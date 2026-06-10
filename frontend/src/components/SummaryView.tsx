/**
 * Summary View Component
 * Displays the generated summary with video player, overview, takeaways, and timestamps
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import YouTube from 'react-native-youtube-iframe';
import { SummaryResponse } from '../services/api';

interface SummaryViewProps {
  summary: SummaryResponse;
  onCopy?: () => void;
  onShare?: () => void;
}

const { width } = Dimensions.get('window');

export const SummaryView: React.FC<SummaryViewProps> = ({
  summary,
  onCopy,
  onShare,
}) => {
  const renderTimestamps = () => {
    if (!summary.timestamps || summary.timestamps.length === 0) {
      return null;
    }

    return (
      <View style={styles.timestampsContainer}>
        <Text style={styles.sectionTitle}>⏱️ Key Moments</Text>
        {summary.timestamps.map((ts, index) => (
          <TouchableOpacity
            key={index}
            style={styles.timestampItem}
            onPress={() => {
              // Could implement seek functionality here
              console.log(`Seek to ${ts.seconds}s`);
            }}
          >
            <View style={styles.timestampBadge}>
              <Text style={styles.timestampText}>{ts.timestamp}</Text>
            </View>
            <Text style={styles.timestampDescription}>{ts.text}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderKeyTakeaways = () => {
    if (!summary.key_takeaways || summary.key_takeaways.length === 0) {
      return null;
    }

    return (
      <View style={styles.takeawaysContainer}>
        <Text style={styles.sectionTitle}>📌 Key Takeaways</Text>
        {summary.key_takeaways.map((takeaway, index) => (
          <View key={index} style={styles.takeawayItem}>
            <Text style={styles.bulletPoint}>•</Text>
            <Text style={styles.takeawayText}>{takeaway}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Video Player */}
      <View style={styles.videoContainer}>
        {Platform.OS !== 'web' ? (
          <YouTube
            iframeBaseUrl="https://www.youtube.com"
            height={220}
            videoId={summary.video_id}
            webViewStyle={styles.youtubeWebView}
          />
        ) : (
          <View style={[styles.youtubeWebContainer, styles.youtubeWebView]}>
            <iframe
              src={`https://www.youtube.com/embed/${summary.video_id}`}
              style={{ width: '100%', height: '100%', border: 'none' }}
              allowFullScreen
            />
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={onCopy}>
          <Text style={styles.actionButtonText}>📋 Copy</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onShare}>
          <Text style={styles.actionButtonText}>🔗 Share</Text>
        </TouchableOpacity>
      </View>

      {/* Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📝 Overview</Text>
        <Text style={styles.overviewText}>{summary.overview}</Text>
      </View>

      {/* Key Takeaways */}
      {renderKeyTakeaways()}

      {/* Timestamps */}
      {renderTimestamps()}

      {/* Full Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📖 Full Summary</Text>
        <Markdown
          style={markdownStyles}
          textContentRenderer={(text) => (
            <Text style={styles.fullSummaryText}>{text}</Text>
          )}
        >
          {summary.full_summary}
        </Markdown>
      </View>

      {/* Metadata */}
      <View style={styles.metadata}>
        {summary.title && (
          <Text style={styles.metadataText} numberOfLines={2}>
            <Text style={styles.metadataLabel}>Title: </Text>
            {summary.title}
          </Text>
        )}
        {summary.duration && (
          <Text style={styles.metadataText}>
            <Text style={styles.metadataLabel}>Duration: </Text>
            {summary.duration}
          </Text>
        )}
        <Text style={styles.metadataText}>
          <Text style={styles.metadataLabel}>Language: </Text>
          {summary.language.toUpperCase()}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  videoContainer: {
    backgroundColor: '#000',
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  youtubeWebView: {
    borderRadius: 12,
  },
  youtubeWebContainer: {
    width: width - 32,
    height: 220,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  overviewText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#374151',
  },
  takeawaysContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  takeawayItem: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  bulletPoint: {
    fontSize: 16,
    color: '#3B82F6',
    marginRight: 8,
    marginTop: 2,
  },
  takeawayText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  timestampsContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  timestampItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  timestampBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  timestampText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  timestampDescription: {
    flex: 1,
    fontSize: 14,
    color: '#4B5563',
  },
  fullSummaryText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  metadata: {
    backgroundColor: '#F3F4F6',
    marginHorizontal: 16,
    marginBottom: 32,
    padding: 12,
    borderRadius: 8,
  },
  metadataText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  metadataLabel: {
    fontWeight: '600',
    color: '#4B5563',
  },
});

const markdownStyles = StyleSheet.create({
  body: {
    color: '#374151',
  },
  paragraph: {
    marginBottom: 12,
  },
  heading1: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  heading2: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 14,
    marginBottom: 6,
  },
  strong: {
    fontWeight: '600',
  },
  em: {
    fontStyle: 'italic',
  },
});

export default SummaryView;
