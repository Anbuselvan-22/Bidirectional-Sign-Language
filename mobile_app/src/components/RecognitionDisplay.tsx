/**
 * RecognitionDisplay Component
 * Displays recognized text with confidence indicators
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { GestureResult } from '../types';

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
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 6,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  currentGestureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#007AFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
  },
  gestureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentGestureLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginRight: 8,
  },
  currentGestureText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  confidenceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  confidenceText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  confidencePercentage: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textScrollView: {
    flex: 1,
    margin: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textScrollContent: {
    padding: 16,
    minHeight: 200,
  },
  recognizedText: {
    fontSize: 20,
    lineHeight: 32,
    color: '#333',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 60,
  },
  historyContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  historyScroll: {
    flexDirection: 'row',
  },
  historyItem: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    alignItems: 'center',
  },
  historyGesture: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  historyConfidence: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  alternativesContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  alternativesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  alternativesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  alternativeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  alternativeLabel: {
    fontSize: 13,
    color: '#333',
    marginRight: 6,
  },
  alternativeConfidence: {
    fontSize: 12,
    color: '#666',
  },
});
