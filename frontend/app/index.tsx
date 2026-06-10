/**
 * Home Screen - Main entry point of the application
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { UrlInput } from '../src/components/UrlInput';
import { SummaryView } from '../src/components/SummaryView';
import { useSummarize } from '../src/hooks/useSummarize';
import { LoadingSpinner } from '../src/components/LoadingSpinner';

export default function HomeScreen() {
  const {
    loading,
    error,
    summary,
    progress,
    summarize,
    reset,
  } = useSummarize({
    summaryLength: 'medium',
    language: 'en',
    onSaveToHistory: true,
  });

  const handleCopySummary = () => {
    if (!summary) return;
    
    const textToCopy = `
${summary.title ? `Title: ${summary.title}\n\n` : ''}Overview:
${summary.overview}

Key Takeaways:
${summary.key_takeaways.map((t: string) => `• ${t}`).join('\n')}

Full Summary:
${summary.full_summary}
    `.trim();

    // For web compatibility
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      Alert.alert('Copied!', 'Summary copied to clipboard');
    }
  };

  const handleShare = () => {
    Alert.alert('Share', 'Share functionality coming soon');
  };

  const handleUrlSubmit = async (url: string) => {
    await summarize(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🎬 YouTube Summarizer</Text>
        <Text style={styles.subtitle}>
          Get AI-powered summaries of any YouTube video
        </Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {!summary && !loading && (
          <View style={styles.inputSection}>
            <Text style={styles.instruction}>
              Paste a YouTube URL to get started
            </Text>
            <UrlInput
              onSubmit={handleUrlSubmit}
              loading={loading}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            
            {/* Features */}
            <View style={styles.features}>
              <View style={styles.feature}>
                <Text style={styles.featureIcon}>⚡</Text>
                <Text style={styles.featureText}>Instant summaries</Text>
              </View>
              <View style={styles.feature}>
                <Text style={styles.featureIcon}>📝</Text>
                <Text style={styles.featureText}>Key takeaways</Text>
              </View>
              <View style={styles.feature}>
                <Text style={styles.featureIcon}>⏱️</Text>
                <Text style={styles.featureText}>Timestamped highlights</Text>
              </View>
            </View>
          </View>
        )}

        {loading && (
          <LoadingSpinner progress={progress} message="Analyzing video content..." />
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>❌</Text>
            <Text style={styles.errorText}>{error}</Text>
            <View style={styles.retryButton} onTouchEnd={() => reset()}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </View>
          </View>
        )}

        {summary && (
          <SummaryView
            summary={summary}
            onCopy={handleCopySummary}
            onShare={handleShare}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
  },
  content: {
    flex: 1,
  },
  inputSection: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  instruction: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 24,
  },
  features: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  feature: {
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
