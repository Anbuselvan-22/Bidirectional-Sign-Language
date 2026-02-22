/**
 * RecognitionDisplay Component
 * Displays recognized text with confidence indicators
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { GestureResult } from '../types';
import { colors, typography, spacing, borderRadius } from '../theme';

interface RecognitionDisplayProps {
  currentText: string;
  currentGesture?: GestureResult;
  recognitionHistory: GestureResult[];
  onClear?: () => void;
  showConfidence?: boolean;
}

export default function RecognitionDisplay({
  currentText,
  currentGesture,
  recognitionHistory,
  onClear,
  showConfidence = true,
}: RecognitionDisplayProps) {
  
  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.85) return '#34C759'; // Green
    if (confidence >= 0.7) return '#FF9500';  // Orange
    return '#FF3B30'; // Red
  };

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 0.85) return 'High';
    if (confidence >= 0.7) return 'Medium';
    return 'Low';
  };

  return (
    <View style={styles.container}>
      {/* Header with clear button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recognized Text</Text>
        {onClear && currentText.length > 0 && (
          <TouchableOpacity onPress={onClear} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Current gesture indicator */}
      {currentGesture && showConfidence && (
        <View style={styles.currentGestureContainer}>
          <View style={styles.gestureInfo}>
            <Text style={styles.currentGestureLabel}>Current:</Text>
            <Text style={styles.currentGestureText}>{currentGesture.label}</Text>
          </View>
          <View
            style={[
              styles.confidenceBadge,
              { backgroundColor: getConfidenceColor(currentGesture.confidence) },
            ]}
          >
            <Text style={styles.confidenceText}>
              {getConfidenceLabel(currentGesture.confidence)}
            </Text>
            <Text style={styles.confidencePercentage}>
              {(currentGesture.confidence * 100).toFixed(0)}%
            </Text>
          </View>
        </View>
      )}

      {/* Main text display */}
      <ScrollView 
        style={styles.textScrollView}
        contentContainerStyle={styles.textScrollContent}
      >
        {currentText.length > 0 ? (
          <Text style={styles.recognizedText}>{currentText}</Text>
        ) : (
          <Text style={styles.placeholderText}>
            Start signing to see recognized text here
          </Text>
        )}
      </ScrollView>

      {/* Recognition history */}
      {recognitionHistory.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Recent Gestures</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.historyScroll}
          >
            {recognitionHistory.slice(-10).reverse().map((gesture, index) => (
              <View key={index} style={styles.historyItem}>
                <Text style={styles.historyGesture}>{gesture.label}</Text>
                <Text style={styles.historyConfidence}>
                  {(gesture.confidence * 100).toFixed(0)}%
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Alternative predictions */}
      {currentGesture?.alternatives && currentGesture.alternatives.length > 0 && (
        <View style={styles.alternativesContainer}>
          <Text style={styles.alternativesTitle}>Alternatives:</Text>
          <View style={styles.alternativesList}>
            {currentGesture.alternatives.map((alt, index) => (
              <View key={index} style={styles.alternativeItem}>
                <Text style={styles.alternativeLabel}>{alt.label}</Text>
                <Text style={styles.alternativeConfidence}>
                  {(alt.confidence * 100).toFixed(0)}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.text,
  },
  clearButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.error,
    borderRadius: borderRadius.md,
  },
  clearButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  currentGestureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.primary,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  gestureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentGestureLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginRight: spacing.sm,
  },
  currentGestureText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  confidenceBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  confidenceText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  confidencePercentage: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  textScrollView: {
    flex: 1,
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  textScrollContent: {
    padding: spacing.md,
    minHeight: 120,
  },
  recognizedText: {
    ...typography.body,
    fontSize: 20,
    lineHeight: 32,
    color: colors.text,
  },
  placeholderText: {
    ...typography.body,
    color: colors.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
  },
  historyContainer: {
    padding: spacing.md,
  },
  historyTitle: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  historyScroll: {
    flexDirection: 'row',
  },
  historyItem: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginRight: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  historyGesture: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  historyConfidence: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  alternativesContainer: {
    padding: spacing.md,
  },
  alternativesTitle: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  alternativesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  alternativeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  alternativeLabel: {
    ...typography.bodySmall,
    color: colors.text,
    marginRight: spacing.sm,
  },
  alternativeConfidence: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
