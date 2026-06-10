/**
 * URL Validation Utilities
 */

export interface ValidationResult {
  isValid: boolean;
  videoId: string | null;
  error?: string;
}

/**
 * Validate and extract video ID from YouTube URL
 * Supports standard, shortened, shorts, and embed URLs
 */
export const validateYouTubeUrl = (url: string): ValidationResult => {
  if (!url || typeof url !== 'string') {
    return { isValid: false, videoId: null, error: 'URL is required' };
  }

  const trimmedUrl = url.trim();

  // YouTube video ID pattern (11 characters)
  const videoIdPattern = '[a-zA-Z0-9_-]{11}';

  // Patterns for different YouTube URL formats
  const patterns: RegExp[] = [
    // Standard watch URL
    new RegExp(`(?:youtube\\.com\\/watch\\?v=|youtube\\.com\\/watch\\?.*?&v=)(${videoIdPattern})`),
    // Shortened youtu.be URL
    new RegExp(`youtu\\.be\\/(${videoIdPattern})`),
    // Shorts URL
    new RegExp(`youtube\\.com\\/shorts\\/(${videoIdPattern})`),
    // Embed URL
    new RegExp(`youtube\\.com\\/embed\\/(${videoIdPattern})`),
    // Live URL
    new RegExp(`youtube\\.com\\/live\\/(${videoIdPattern})`),
  ];

  for (const pattern of patterns) {
    const match = trimmedUrl.match(pattern);
    if (match && match[1]) {
      return { isValid: true, videoId: match[1] };
    }
  }

  return {
    isValid: false,
    videoId: null,
    error: 'Invalid YouTube URL. Please enter a valid YouTube video link.',
  };
};

/**
 * Extract video ID from URL
 */
export const extractVideoId = (url: string): string | null => {
  const result = validateYouTubeUrl(url);
  return result.videoId;
};

/**
 * Format video ID into standard YouTube URL
 */
export const formatYouTubeUrl = (videoId: string): string => {
  return `https://www.youtube.com/watch?v=${videoId}`;
};

/**
 * Format video ID into embeddable URL
 */
export const formatEmbedUrl = (videoId: string): string => {
  return `https://www.youtube.com/embed/${videoId}`;
};

/**
 * Format video ID into shortened URL
 */
export const formatShortUrl = (videoId: string): string => {
  return `https://youtu.be/${videoId}`;
};

/**
 * Check if URL is a YouTube Shorts URL
 */
export const isShortsUrl = (url: string): boolean => {
  return url.includes('youtube.com/shorts/');
};

/**
 * Get thumbnail URL for a video
 */
export const getThumbnailUrl = (videoId: string, quality: 'default' | 'hq' | 'mq' | 'sd' | 'max' = 'hq'): string => {
  const qualities = {
    default: 'default',
    hq: 'hqdefault',
    mq: 'mqdefault',
    sd: 'sddefault',
    max: 'maxresdefault',
  };

  return `https://img.youtube.com/vi/${videoId}/${qualities[quality]}.jpg`;
};
