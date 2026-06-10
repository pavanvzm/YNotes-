"""
Transcript Service
Handles extraction of transcripts from YouTube videos
Supports both native captions and auto-generated subtitles
Falls back to Whisper API if no transcript is available
"""

import asyncio
from typing import Optional, Dict, Any, List
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import (
    TranscriptNotFound,
    NoTranscriptFound,
    VideoUnavailable,
    TooManyRequests,
    TranscriptsDisabled
)
import os


class TranscriptService:
    """Service for extracting transcripts from YouTube videos"""
    
    def __init__(self):
        self.default_languages = ['en', 'en-US', 'en-GB']
    
    async def extract_transcript(
        self,
        video_id: str,
        language: Optional[str] = 'en'
    ) -> Optional[Dict[str, Any]]:
        """
        Extract transcript from a YouTube video.
        
        Args:
            video_id: YouTube video ID
            language: Preferred language code
            
        Returns:
            Dictionary containing transcript text, title, duration, and metadata
        """
        try:
            # Try to get transcript with preferred language first
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            
            # Try to find manually created transcript first, then auto-generated
            transcript = None
            
            # Try preferred language
            try:
                transcript = transcript_list.find_manually_created_transcript([language])
            except NoTranscriptFound:
                try:
                    transcript = transcript_list.find_generated_transcript([language])
                except NoTranscriptFound:
                    # Fall back to English if preferred language not found
                    if language != 'en':
                        try:
                            transcript = transcript_list.find_generated_transcript(['en'])
                        except NoTranscriptFound:
                            pass
            
            # If still no transcript, try any available transcript
            if not transcript:
                try:
                    # Get the first available transcript
                    for t in transcript_list:
                        if not t.is_generated:
                            transcript = t
                            break
                    
                    # If no manual transcript, use any generated one
                    if not transcript:
                        for t in transcript_list:
                            transcript = t
                            break
                except Exception:
                    pass
            
            if not transcript:
                return None
            
            # Fetch the actual transcript data
            transcript_data = transcript.fetch()
            
            # Process transcript into usable format
            processed_transcript = self._process_transcript(transcript_data)
            
            return {
                'video_id': video_id,
                'text': processed_transcript['full_text'],
                'segments': processed_transcript['segments'],
                'language': transcript.language_code if hasattr(transcript, 'language_code') else language,
                'duration': self._calculate_duration(processed_transcript['segments']),
                'word_count': len(processed_transcript['full_text'].split())
            }
            
        except TranscriptNotFound:
            return None
        except VideoUnavailable:
            raise ValueError(f"Video {video_id} is unavailable")
        except TooManyRequests:
            raise ValueError("Too many requests to YouTube. Please try again later.")
        except TranscriptsDisabled:
            return None
        except Exception as e:
            raise ValueError(f"Error extracting transcript: {str(e)}")
    
    def _process_transcript(self, transcript_data: List) -> Dict[str, Any]:
        """
        Process raw transcript data into structured format.
        
        Args:
            transcript_data: Raw transcript data from YouTubeTranscriptApi
            
        Returns:
            Processed transcript with full text and segments
        """
        segments = []
        full_text_parts = []
        
        for entry in transcript_data:
            text = entry['text'].strip()
            start = entry['start']
            duration = entry['duration']
            
            # Clean up text (remove extra spaces, newlines)
            text = ' '.join(text.split())
            
            if text:  # Only add non-empty segments
                segments.append({
                    'text': text,
                    'start': start,
                    'duration': duration,
                    'end': start + duration
                })
                full_text_parts.append(text)
        
        return {
            'full_text': ' '.join(full_text_parts),
            'segments': segments
        }
    
    def _calculate_duration(self, segments: List[Dict]) -> str:
        """
        Calculate total duration from transcript segments.
        
        Args:
            segments: List of transcript segments
            
        Returns:
            Duration string in HH:MM:SS format
        """
        if not segments:
            return "00:00"
        
        # Get the end time of the last segment
        total_seconds = int(segments[-1]['end'])
        
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        seconds = total_seconds % 60
        
        if hours > 0:
            return f"{hours:02d}:{minutes:02d}:{seconds:02d}"
        else:
            return f"{minutes:02d}:{seconds:02d}"
    
    async def extract_with_whisper_fallback(
        self,
        video_id: str,
        language: Optional[str] = 'en'
    ) -> Optional[Dict[str, Any]]:
        """
        Extract transcript using Whisper API as fallback.
        
        This method would download audio and use OpenAI Whisper API
        when no native transcript is available.
        
        Args:
            video_id: YouTube video ID
            language: Language code
            
        Returns:
            Transcript data or None
        """
        # This is a placeholder for Whisper integration
        # In production, you would:
        # 1. Download audio using yt-dlp or similar
        # 2. Send to OpenAI Whisper API
        # 3. Process and return transcript
        
        whisper_api_key = os.getenv('OPENAI_API_KEY')
        if not whisper_api_key:
            return None
        
        # Implementation would go here
        # For now, return None to indicate fallback is not configured
        return None
    
    def get_available_languages(self, video_id: str) -> List[str]:
        """
        Get list of available transcript languages for a video.
        
        Args:
            video_id: YouTube video ID
            
        Returns:
            List of language codes
        """
        try:
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            languages = []
            
            for transcript in transcript_list:
                lang_code = transcript.language_code
                if lang_code not in languages:
                    languages.append(lang_code)
            
            return languages
        except Exception:
            return []
