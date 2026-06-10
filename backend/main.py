"""
YouTube Summarizer - Backend API
FastAPI application for YouTube transcript extraction and AI-powered summarization
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import Optional, List, Dict, Any
import os
from dotenv import load_dotenv

from app.services.transcript_service import TranscriptService
from app.services.summarization_service import SummarizationService
from app.utils.url_validator import validate_youtube_url, extract_video_id

# Load environment variables
load_dotenv()

app = FastAPI(
    title="YouTube Summarizer API",
    description="API for extracting YouTube transcripts and generating AI summaries",
    version="1.0.0"
)

# CORS configuration for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8080",
        "http://localhost:19006",  # Expo
        "exp://localhost:19000",
        "*"  # In production, restrict this to your actual domains
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
transcript_service = TranscriptService()
summarization_service = SummarizationService()


class SummarizeRequest(BaseModel):
    url: str
    language: Optional[str] = "en"
    summary_length: Optional[str] = "medium"  # short, medium, long


class TimestampPoint(BaseModel):
    timestamp: str
    text: str
    seconds: int


class SummaryResponse(BaseModel):
    video_id: str
    title: Optional[str]
    overview: str
    key_takeaways: List[str]
    timestamps: List[TimestampPoint]
    full_summary: str
    duration: Optional[str]
    language: str


class HistoryItem(BaseModel):
    video_id: str
    title: Optional[str]
    summary_preview: str
    created_at: str


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "YouTube Summarizer API",
        "version": "1.0.0"
    }


@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "ok",
        "services": {
            "transcript_extraction": "available",
            "summarization": "available"
        }
    }


@app.post("/api/summarize", response_model=SummaryResponse)
async def summarize_video(request: SummarizeRequest):
    """
    Extract transcript from YouTube video and generate AI summary
    
    Args:
        request: SummarizeRequest containing YouTube URL and options
        
    Returns:
        SummaryResponse with structured summary data
    """
    # Validate YouTube URL
    is_valid, video_id = validate_youtube_url(request.url)
    
    if not is_valid or not video_id:
        raise HTTPException(
            status_code=400,
            detail="Invalid YouTube URL. Please provide a valid YouTube video URL."
        )
    
    try:
        # Extract transcript
        transcript_data = await transcript_service.extract_transcript(
            video_id=video_id,
            language=request.language
        )
        
        if not transcript_data or not transcript_data.get('text'):
            raise HTTPException(
                status_code=404,
                detail="No transcript available for this video. " +
                       "The video may not have captions or auto-generated subtitles."
            )
        
        # Generate summary using LLM
        summary_result = await summarization_service.generate_summary(
            transcript=transcript_data['text'],
            summary_length=request.summary_length,
            language=request.language
        )
        
        return SummaryResponse(
            video_id=video_id,
            title=transcript_data.get('title'),
            overview=summary_result.get('overview', ''),
            key_takeaways=summary_result.get('key_takeaways', []),
            timestamps=summary_result.get('timestamps', []),
            full_summary=summary_result.get('full_summary', ''),
            duration=transcript_data.get('duration'),
            language=request.language
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing video: {str(e)}"
        )


@app.get("/api/video/{video_id}/transcript")
async def get_transcript(video_id: str, language: Optional[str] = "en"):
    """
    Get raw transcript for a YouTube video
    
    Args:
        video_id: YouTube video ID
        language: Language code for transcript
        
    Returns:
        Transcript text and metadata
    """
    try:
        transcript_data = await transcript_service.extract_transcript(
            video_id=video_id,
            language=language
        )
        
        if not transcript_data:
            raise HTTPException(
                status_code=404,
                detail="Transcript not found for this video"
            )
        
        return transcript_data
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error fetching transcript: {str(e)}"
        )


@app.get("/api/history")
async def get_history(limit: Optional[int] = 10):
    """
    Get recent summary history (placeholder - implement with database)
    
    In production, this would query a database for user's summary history
    """
    # Placeholder implementation
    return {
        "history": [],
        "total": 0
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
