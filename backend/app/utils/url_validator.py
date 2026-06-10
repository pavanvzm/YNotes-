"""
URL Validator Utility
Validates and extracts video IDs from YouTube URLs
"""

import re
from typing import Tuple, Optional


def validate_youtube_url(url: str) -> Tuple[bool, Optional[str]]:
    """
    Validate a YouTube URL and extract the video ID.
    
    Supports:
    - Standard URLs: https://www.youtube.com/watch?v=VIDEO_ID
    - Shortened URLs: https://youtu.be/VIDEO_ID
    - Shorts URLs: https://www.youtube.com/shorts/VIDEO_ID
    - Embed URLs: https://www.youtube.com/embed/VIDEO_ID
    
    Args:
        url: The YouTube URL to validate
        
    Returns:
        Tuple of (is_valid, video_id)
    """
    if not url or not isinstance(url, str):
        return False, None
    
    # Clean the URL
    url = url.strip()
    
    # YouTube video ID pattern (11 characters, alphanumeric plus _ and -)
    video_id_pattern = r'[a-zA-Z0-9_-]{11}'
    
    # Patterns for different YouTube URL formats
    patterns = [
        # Standard watch URL
        r'(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.*?&v=)(' + video_id_pattern + r')',
        # Shortened youtu.be URL
        r'youtu\.be\/(' + video_id_pattern + r')',
        # Shorts URL
        r'youtube\.com\/shorts\/(' + video_id_pattern + r')',
        # Embed URL
        r'youtube\.com\/embed\/(' + video_id_pattern + r')',
        # Live URL
        r'youtube\.com\/live\/(' + video_id_pattern + r')',
        # Mobile URL
        r'm\.youtube\.com\/watch\?v=(' + video_id_pattern + r')',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            video_id = match.group(1)
            return True, video_id
    
    return False, None


def extract_video_id(url: str) -> Optional[str]:
    """
    Extract video ID from a YouTube URL.
    
    Args:
        url: The YouTube URL
        
    Returns:
        Video ID if valid, None otherwise
    """
    is_valid, video_id = validate_youtube_url(url)
    return video_id if is_valid else None


def is_youtube_url(url: str) -> bool:
    """
    Check if a URL is a valid YouTube URL.
    
    Args:
        url: The URL to check
        
    Returns:
        True if valid YouTube URL, False otherwise
    """
    is_valid, _ = validate_youtube_url(url)
    return is_valid


def format_youtube_url(video_id: str) -> str:
    """
    Format a video ID into a standard YouTube URL.
    
    Args:
        video_id: The YouTube video ID
        
    Returns:
        Standard YouTube URL
    """
    return f"https://www.youtube.com/watch?v={video_id}"


def format_short_url(video_id: str) -> str:
    """
    Format a video ID into a shortened YouTube URL.
    
    Args:
        video_id: The YouTube video ID
        
    Returns:
        Shortened YouTube URL
    """
    return f"https://youtu.be/{video_id}"


def format_embed_url(video_id: str) -> str:
    """
    Format a video ID into an embeddable YouTube URL.
    
    Args:
        video_id: The YouTube video ID
        
    Returns:
        Embeddable YouTube URL
    """
    return f"https://www.youtube.com/embed/{video_id}"
