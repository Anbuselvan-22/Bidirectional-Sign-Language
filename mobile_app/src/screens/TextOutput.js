import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

export default function TextOutput() {
  const [recognizedText, setRecognizedText] = useState('');
  const [history, setHistory] = useState([]);

  const clearText = () => {
    setRecognizedText('');
    setHistory([]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recognized Text</Text>
        <TouchableOpacity onPress={clearText} style={styles.clearButton}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.textArea}>
        <Text style={styles.currentText}>{recognizedText || 'No text recognized yet'}</Text>
      </ScrollView>

      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>History</Text>
        <ScrollView style={styles.historyList}>
          {history.length > 0 ? (
            history.map((item, index) => (
              <Text key={index} style={styles.historyItem}>
                {item}
              </Text>
            ))
          ) : (
            <Text style={styles.emptyHistory}>No history yet</Text>
          )}
        </ScrollView>
      </View>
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
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 5,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  textArea: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
  },
  currentText: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
  },
  historySection: {
    height: 150,
    backgroundColor: 'white',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  historyList: {
    flex: 1,
  },
  historyItem: {
    fontSize: 14,
    color: '#666',
    paddingVertical: 5,
  },
  emptyHistory: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
});
