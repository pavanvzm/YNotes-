/**
 * Storage Service for local persistence using AsyncStorage
 * Handles caching of summaries and history
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SummaryHistoryItem {
  id: string;
  videoId: string;
  url: string;
  title: string | null;
  overview: string;
  keyTakeaways: string[];
  timestamps: Array<{ timestamp: string; text: string; seconds: number }>;
  fullSummary: string;
  duration: string | null;
  language: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  HISTORY: '@youtube_summarizer:history',
  SETTINGS: '@youtube_summarizer:settings',
};

const MAX_HISTORY_ITEMS = 50;

/**
 * Save a summary to history
 */
export const saveToHistory = async (item: Omit<SummaryHistoryItem, 'id' | 'createdAt'>): Promise<void> => {
  try {
    const history = await getHistory();
    
    // Check if already exists (update if so)
    const existingIndex = history.findIndex(h => h.videoId === item.videoId);
    
    const newItem: SummaryHistoryItem = {
      ...item,
      id: `${item.videoId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    let updatedHistory: SummaryHistoryItem[];
    
    if (existingIndex >= 0) {
      // Update existing item and move to front
      updatedHistory = [
        newItem,
        ...history.filter((_, index) => index !== existingIndex),
      ];
    } else {
      // Add new item to front
      updatedHistory = [newItem, ...history];
    }

    // Limit history size
    if (updatedHistory.length > MAX_HISTORY_ITEMS) {
      updatedHistory = updatedHistory.slice(0, MAX_HISTORY_ITEMS);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('[Storage] Error saving to history:', error);
  }
};

/**
 * Get all history items
 */
export const getHistory = async (): Promise<SummaryHistoryItem[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('[Storage] Error getting history:', error);
    return [];
  }
};

/**
 * Get a specific history item by video ID
 */
export const getHistoryItem = async (videoId: string): Promise<SummaryHistoryItem | null> => {
  try {
    const history = await getHistory();
    return history.find(h => h.videoId === videoId) || null;
  } catch (error) {
    console.error('[Storage] Error getting history item:', error);
    return null;
  }
};

/**
 * Remove a history item
 */
export const removeFromHistory = async (videoId: string): Promise<void> => {
  try {
    const history = await getHistory();
    const updatedHistory = history.filter(h => h.videoId !== videoId);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('[Storage] Error removing from history:', error);
  }
};

/**
 * Clear all history
 */
export const clearHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (error) {
    console.error('[Storage] Error clearing history:', error);
  }
};

/**
 * Save app settings
 */
export const saveSettings = async (settings: Record<string, any>): Promise<void> => {
  try {
    const currentSettings = await getSettings();
    const updatedSettings = { ...currentSettings, ...settings };
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
  } catch (error) {
    console.error('[Storage] Error saving settings:', error);
  }
};

/**
 * Get app settings
 */
export const getSettings = async (): Promise<Record<string, any>> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('[Storage] Error getting settings:', error);
    return {};
  }
};

/**
 * Check if a video is in history
 */
export const isInHistory = async (videoId: string): Promise<boolean> => {
  const item = await getHistoryItem(videoId);
  return item !== null;
};
