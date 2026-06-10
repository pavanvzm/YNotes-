"""
Summarization Service
Handles AI-powered summarization of YouTube transcripts using LLMs
Implements chunking strategies for long-form content
"""

import asyncio
from typing import Optional, Dict, Any, List
import os
from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains.combine_documents.stuff import stuff_documents_chain
import json


class SummarizationService:
    """Service for generating AI summaries from transcripts"""
    
    def __init__(self):
        self.llm = self._initialize_llm()
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=4000,  # Safe margin below token limits
            chunk_overlap=200,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""]
        )
        
        # Token limits for different models
        self.token_limits = {
            'gpt-4o-mini': 128000,
            'gpt-4-turbo': 128000,
            'claude-3-5-sonnet': 200000,
            'claude-3-haiku': 200000
        }
    
    def _initialize_llm(self):
        """Initialize the LLM based on environment configuration"""
        llm_provider = os.getenv('LLM_PROVIDER', 'openai').lower()
        
        if llm_provider == 'anthropic':
            api_key = os.getenv('ANTHROPIC_API_KEY')
            if not api_key:
                raise ValueError("ANTHROPIC_API_KEY not set in environment")
            
            return ChatAnthropic(
                model="claude-3-5-sonnet-20241022",
                temperature=0.3,
                max_tokens=4096,
                anthropic_api_key=api_key
            )
        else:
            # Default to OpenAI
            api_key = os.getenv('OPENAI_API_KEY')
            if not api_key:
                raise ValueError("OPENAI_API_KEY not set in environment")
            
            return ChatOpenAI(
                model="gpt-4o-mini",
                temperature=0.3,
                max_tokens=4096,
                openai_api_key=api_key
            )
    
    async def generate_summary(
        self,
        transcript: str,
        summary_length: str = 'medium',
        language: str = 'en'
    ) -> Dict[str, Any]:
        """
        Generate a structured summary from transcript text.
        
        Uses Map-Reduce strategy for long transcripts that exceed context limits.
        
        Args:
            transcript: Full transcript text
            summary_length: Desired length ('short', 'medium', 'long')
            language: Language code for output
            
        Returns:
            Dictionary with overview, key_takeaways, timestamps, and full_summary
        """
        # Determine appropriate chunking strategy based on length
        word_count = len(transcript.split())
        
        # Short transcripts (< 3000 words) - Single pass
        if word_count < 3000:
            return await self._summarize_single_pass(
                transcript, summary_length, language
            )
        
        # Medium transcripts (3000-8000 words) - Refined single pass
        elif word_count < 8000:
            return await self._summarize_refine(
                transcript, summary_length, language
            )
        
        # Long transcripts (8000+ words) - Map-Reduce strategy
        else:
            return await self._summarize_map_reduce(
                transcript, summary_length, language
            )
    
    async def _summarize_single_pass(
        self,
        transcript: str,
        summary_length: str,
        language: str
    ) -> Dict[str, Any]:
        """Generate summary in a single LLM call for short transcripts"""
        
        prompt_template = self._create_summary_prompt(summary_length, language)
        
        chain = prompt_template | self.llm | JsonOutputParser()
        
        try:
            result = await chain.ainvoke({"transcript": transcript})
            return self._format_summary_result(result)
        except Exception as e:
            # Fallback to string parsing if JSON parsing fails
            return await self._summarize_with_fallback(
                transcript, summary_length, language
            )
    
    async def _summarize_refine(
        self,
        transcript: str,
        summary_length: str,
        language: str
    ) -> Dict[str, Any]:
        """Generate summary using refine strategy for medium transcripts"""
        
        # Split into chunks
        chunks = self.text_splitter.split_text(transcript)
        
        if len(chunks) <= 2:
            return await self._summarize_single_pass(
                transcript, summary_length, language
            )
        
        # Initial summary of first chunk
        prompt_template = self._create_summary_prompt(summary_length, language)
        initial_chain = prompt_template | self.llm | JsonOutputParser()
        
        try:
            current_summary = await initial_chain.ainvoke({
                "transcript": chunks[0]
            })
            
            # Refine with each subsequent chunk
            refine_prompt = ChatPromptTemplate.from_messages([
                ("system", f"You are refining a video summary. Integrate new information while maintaining coherence. Output in {language}."),
                ("human", """Previous Summary:
{previous_summary}

New Content:
{new_content}

Refine the summary by incorporating important points from the new content. Maintain the same structure.

Return JSON with these fields:
- overview: Brief 2-3 sentence overview
- key_takeaways: List of 5-7 main points
- timestamps: List of {{timestamp, text, seconds}} for important moments
- full_summary: Comprehensive paragraph-style summary""")
            ])
            
            refine_chain = refine_prompt | self.llm | JsonOutputParser()
            
            for chunk in chunks[1:]:
                refined = await refine_chain.ainvoke({
                    "previous_summary": json.dumps(current_summary),
                    "new_content": chunk
                })
                current_summary = refined
            
            return self._format_summary_result(current_summary)
            
        except Exception as e:
            # Fallback to single pass with truncation
            truncated = transcript[:15000]  # Limit to prevent timeout
            return await self._summarize_single_pass(
                truncated, summary_length, language
            )
    
    async def _summarize_map_reduce(
        self,
        transcript: str,
        summary_length: str,
        language: str
    ) -> Dict[str, Any]:
        """Generate summary using Map-Reduce for very long transcripts"""
        
        # Split transcript into chunks
        chunks = self.text_splitter.split_text(transcript)
        
        # Map phase: Summarize each chunk independently
        map_prompt = ChatPromptTemplate.from_messages([
            ("system", f"You are summarizing a portion of a video transcript. Provide concise, factual summaries. Output in {language}."),
            ("human", """Transcript excerpt:
{chunk_text}

Provide a structured summary of this excerpt:
- Key points covered
- Important facts or claims
- Notable quotes or statements

Format as bullet points.""")
        ])
        
        map_chain = map_prompt | self.llm | StrOutputParser()
        
        # Process chunks in batches to avoid rate limits
        chunk_summaries = []
        batch_size = 3
        
        for i in range(0, len(chunks), batch_size):
            batch = chunks[i:i + batch_size]
            tasks = [
                map_chain.ainvoke({"chunk_text": chunk})
                for chunk in batch
            ]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for result in results:
                if isinstance(result, Exception):
                    continue
                chunk_summaries.append(result)
            
            # Small delay between batches
            if i + batch_size < len(chunks):
                await asyncio.sleep(0.5)
        
        # Reduce phase: Combine all chunk summaries
        combined_summaries = "\n\n".join(chunk_summaries)
        
        reduce_prompt = ChatPromptTemplate.from_messages([
            ("system", f"You are creating a final comprehensive summary from multiple partial summaries. Output in {language}."),
            ("human", """Partial summaries from video segments:
{summaries}

Create a comprehensive, well-structured final summary with:
1. A brief 2-3 sentence overview
2. 5-7 key takeaways as bullet points
3. Timestamped highlights (estimate based on content flow)
4. A detailed paragraph-style summary

Return ONLY valid JSON with this exact structure:
{{
    "overview": "string",
    "key_takeaways": ["point1", "point2", ...],
    "timestamps": [{{"timestamp": "MM:SS", "text": "description", "seconds": 120}}, ...],
    "full_summary": "string"
}}""")
        ])
        
        reduce_chain = reduce_prompt | self.llm | JsonOutputParser()
        
        try:
            final_result = await reduce_chain.ainvoke({
                "summaries": combined_summaries
            })
            return self._format_summary_result(final_result)
        except Exception as e:
            # Final fallback
            return await self._summarize_with_fallback(
                transcript[:20000], summary_length, language
            )
    
    async def _summarize_with_fallback(
        self,
        transcript: str,
        summary_length: str,
        language: str
    ) -> Dict[str, Any]:
        """Fallback summarization when JSON parsing fails"""
        
        prompt_template = self._create_summary_prompt(summary_length, language)
        chain = prompt_template | self.llm | StrOutputParser()
        
        result = await chain.ainvoke({"transcript": transcript})
        
        # Parse the result manually
        return {
            "overview": result[:500] if len(result) > 500 else result,
            "key_takeaways": self._extract_bullet_points(result),
            "timestamps": [],
            "full_summary": result
        }
    
    def _create_summary_prompt(
        self,
        summary_length: str,
        language: str
    ) -> ChatPromptTemplate:
        """Create the summary generation prompt"""
        
        length_instructions = {
            'short': "Keep the summary very concise (200-300 words). Focus only on the most critical points.",
            'medium': "Provide a balanced summary (400-600 words) with good detail on main points.",
            'long': "Create a comprehensive summary (800-1000 words) covering all significant aspects."
        }
        
        instruction = length_instructions.get(summary_length, length_instructions['medium'])
        
        return ChatPromptTemplate.from_messages([
            ("system", f"""You are an expert at summarizing video content. Your task is to create clear, accurate, and useful summaries.
Language: {language}
{instruction}

Always return valid JSON with this exact structure:
{{
    "overview": "A brief 2-3 sentence overview of the video's main topic",
    "key_takeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3", ...],
    "timestamps": [
        {{"timestamp": "MM:SS", "text": "Brief description", "seconds": 120}},
        ...
    ],
    "full_summary": "A comprehensive paragraph-style summary covering all main points"
}}

Important:
- Extract 5-7 key takeaways
- Include 3-5 timestamped highlights if possible
- Be accurate and don't hallucinate information
- Maintain neutral, informative tone"""),
            ("human", """Video Transcript:
{transcript}

Generate the structured summary in JSON format.""")
        ])
    
    def _format_summary_result(self, result: Dict) -> Dict[str, Any]:
        """Ensure consistent formatting of summary results"""
        return {
            "overview": result.get("overview", ""),
            "key_takeaways": result.get("key_takeaways", []),
            "timestamps": result.get("timestamps", []),
            "full_summary": result.get("full_summary", "")
        }
    
    def _extract_bullet_points(self, text: str) -> List[str]:
        """Extract bullet points from unstructured text"""
        import re
        
        # Look for common bullet point patterns
        patterns = [
            r'^(?:[-•*]\s*|\d+\.\s*) (.+)$',
            r'^(?:\s*[-•*]\s*|\s*\d+\.\s*) (.+)$'
        ]
        
        points = []
        for line in text.split('\n'):
            for pattern in patterns:
                match = re.match(pattern, line.strip())
                if match:
                    points.append(match.group(1))
                    break
        
        # If no bullet points found, split by paragraphs
        if not points:
            paragraphs = [p.strip() for p in text.split('\n\n') if len(p.strip()) > 50]
            points = paragraphs[:5]
        
        return points[:7]  # Limit to 7 points
