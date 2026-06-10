/**
 * Loading Spinner Component
 * Shows progress during summarization with loading states and animations
 */

import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Animated,
} from 'react-native';

interface LoadingSpinnerProps {
  progress?: number;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  progress = 0,
  message = 'Processing...',
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#3B82F6" />
        
        <Text style={styles.message}>{message}</Text>
        
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
        
        <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        
        {/* Status Messages */}
        <View style={styles.statusMessages}>
          {progress < 30 && (
            <Text style={styles.statusText}>📥 Fetching transcript...</Text>
          )}
          {progress >= 30 && progress < 60 && (
            <Text style={styles.statusText}>🧠 Analyzing content...</Text>
          )}
          {progress >= 60 && progress < 90 && (
            <Text style={styles.statusText}>✍️ Generating summary...</Text>
          )}
          {progress >= 90 && (
            <Text style={styles.statusText}>✨ Finalizing...</Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 40,
  },
  content: {
    alignItems: 'center',
    maxWidth: 300,
  },
  message: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 24,
    marginBottom: 8,
  },
  progressContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    fontWeight: '500',
  },
  statusMessages: {
    marginTop: 20,
    minHeight: 24,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: '#4B5563',
  },
});

export default LoadingSpinner;
