import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function GestureScreen() {
  const [currentGesture, setCurrentGesture] = useState(null);
  const [confidence, setConfidence] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Real-Time Gesture Recognition</Text>
      
      <View style={styles.gestureDisplay}>
        {currentGesture ? (
          <>
            <Text style={styles.gestureText}>{currentGesture}</Text>
            <Text style={styles.confidenceText}>
              Confidence: {(confidence * 100).toFixed(1)}%
            </Text>
          </>
        ) : (
          <Text style={styles.placeholderText}>Show a gesture to begin</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  gestureDisplay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  gestureText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  confidenceText: {
    fontSize: 16,
    color: '#666',
  },
  placeholderText: {
    fontSize: 18,
    color: '#999',
  },
});
