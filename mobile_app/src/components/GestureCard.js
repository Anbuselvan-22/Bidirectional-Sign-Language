import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function GestureCard({ gesture, confidence, timestamp }) {
  const getConfidenceColor = (conf) => {
    if (conf >= 0.8) return '#34C759';
    if (conf >= 0.6) return '#FF9500';
    return '#FF3B30';
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.gestureLabel}>{gesture || 'Unknown'}</Text>
        <View
          style={[
            styles.confidenceBadge,
            { backgroundColor: getConfidenceColor(confidence) },
          ]}
        >
          <Text style={styles.confidenceText}>
            {(confidence * 100).toFixed(0)}%
          </Text>
        </View>
      </View>

      {timestamp && (
        <Text style={styles.timestamp}>
          {new Date(timestamp).toLocaleTimeString()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gestureLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  confidenceText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
});
