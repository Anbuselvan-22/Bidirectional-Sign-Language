import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Speech from 'expo-speech';

export default function AudioPlayer({ text, autoPlay = false }) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = async () => {
    if (!text) return;

    setIsSpeaking(true);
    Speech.speak(text, {
      language: 'en-US',
      pitch: 1.0,
      rate: 1.0,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const stop = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  React.useEffect(() => {
    if (autoPlay && text) {
      speak();
    }
  }, [text, autoPlay]);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, isSpeaking && styles.buttonActive]}
        onPress={isSpeaking ? stop : speak}
        disabled={!text}
      >
        <Text style={styles.buttonText}>
          {isSpeaking ? '⏸ Stop' : '🔊 Speak'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
