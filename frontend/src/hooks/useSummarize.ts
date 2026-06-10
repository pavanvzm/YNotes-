/**
 * Custom hook for managing summarization state and logic
 */

import { useState, useCallback } from 'react';
import { summarizeVideo, SummaryResponse } from '../services/api';
import { saveToHistory } from '../services/storage';
import { validateYouTubeUrl } from '../utils/urlValidation';

export interface UseSummarizeOptions {
  language?: string;
  summaryLength?: 'short' | 'medium' | 'long';
  onSaveToHistory?: boolean;
}

export interface UseSummarizeReturn {
  loading: boolean;
  error: string | null;
  summary: SummaryResponse | null;
  progress: number;
  summarize: (url: string) => Promise<void>;
  reset: () => void;
}

export const useSummarize = (
  options: UseSummarizeOptions = {}
): UseSummarizeReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [progress, setProgress] = useState(0);

  const summarize = useCallback(async (url: string) => {
    // Validate URL first
    const validation = validateYouTubeUrl(url);
    
    if (!validation.isValid || !validation.videoId) {
      setError(validation.error || 'Invalid YouTube URL');
      return;
    }

    setLoading(true);
    setError(null);
    setProgress(10); // Initial progress

    try {
      // Simulate progress updates during the API call
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 500);

      const result = await summarizeVideo(url, {
        language: options.language,
        summaryLength: options.summaryLength,
      });

      clearInterval(progressInterval);
      setProgress(100);

      setSummary(result);

      // Save to history if enabled
      if (options.onSaveToHistory !== false) {
        await saveToHistory({
          videoId: result.video_id,
          url: `https://www.youtube.com/watch?v=${result.video_id}`,
          title: result.title,
          overview: result.overview,
          keyTakeaways: result.key_takeaways,
          timestamps: result.timestamps,
          fullSummary: result.full_summary,
          duration: result.duration,
          language: result.language,
        });
      }
    } catch (err: any) {
      console.error('Summarization error:', err);
      
      let errorMessage = 'Failed to generate summary. Please try again.';
      
      if (err.response?.status === 404) {
        errorMessage = 'No transcript available for this video.';
      } else if (err.response?.status === 400) {
        errorMessage = 'Invalid video URL.';
      } else if (err.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Request timed out. The video may be too long.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [options.language, options.summaryLength, options.onSaveToHistory]);

  const reset = useCallback(() => {
    setSummary(null);
    setError(null);
    setLoading(false);
    setProgress(0);
  }, []);

  return {
    loading,
    error,
    summary,
    progress,
    summarize,
    reset,
  };
};
