import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function RecognitionModeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Recognition Mode</Text>
      <Text style={styles.subtext}>Camera view and gesture recognition will be implemented here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
