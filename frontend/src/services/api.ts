/**
 * API Service for communicating with the backend
 */

import axios from 'axios';
import Constants from 'expo-constants';

// Backend API URL - configure based on environment
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 second timeout for long summarizations
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging/debugging
api.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        `[API] Error ${error.response.status}:`,
        error.response.data
      );
    } else if (error.request) {
      console.error('[API] Network error:', error.message);
    } else {
      console.error('[API] Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export interface TimestampPoint {
  timestamp: string;
  text: string;
  seconds: number;
}

export interface SummaryResponse {
  video_id: string;
  title: string | null;
  overview: string;
  key_takeaways: string[];
  timestamps: TimestampPoint[];
  full_summary: string;
  duration: string | null;
  language: string;
}

export interface SummarizeRequest {
  url: string;
  language?: string;
  summary_length?: 'short' | 'medium' | 'long';
}

export const summarizeVideo = async (
  url: string,
  options: {
    language?: string;
    summaryLength?: 'short' | 'medium' | 'long';
  } = {}
): Promise<SummaryResponse> => {
  const request: SummarizeRequest = {
    url,
    language: options.language || 'en',
    summary_length: options.summaryLength || 'medium',
  };

  const response = await api.post<SummaryResponse>('/api/summarize', request);
  return response.data;
};

export const getTranscript = async (
  videoId: string,
  language: string = 'en'
): Promise<{
  video_id: string;
  text: string;
  segments: Array<{ text: string; start: number; duration: number }>;
  language: string;
  duration: string;
  word_count: number;
}> => {
  const response = await api.get(`/api/video/${videoId}/transcript`, {
    params: { language },
  });
  return response.data;
};

export const healthCheck = async (): Promise<{
  status: string;
  services: Record<string, string>;
}> => {
  const response = await api.get('/api/health');
  return response.data;
};

export default api;
