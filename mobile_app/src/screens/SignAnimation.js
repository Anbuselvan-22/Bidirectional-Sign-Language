import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';

export default function SignAnimation() {
  const [inputText, setInputText] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const playAnimation = () => {
    if (inputText.trim()) {
      setIsPlaying(true);
      // TODO: Implement animation playback
      setTimeout(() => setIsPlaying(false), 2000);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Text to Sign Animation</Text>

      <View style={styles.animationArea}>
        {isPlaying ? (
          <Text style={styles.animationText}>Playing animation...</Text>
        ) : (
          <Text style={styles.placeholderText}>
            Enter text below to see sign animation
          </Text>
        )}
      </View>

      <View style={styles.inputSection}>
        <TextInput
          style={styles.input}
          placeholder="Type text here..."
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity
          style={[styles.playButton, !inputText.trim() && styles.playButtonDisabled]}
          onPress={playAnimation}
          disabled={!inputText.trim() || isPlaying}
        >
          <Text style={styles.playButtonText}>
            {isPlaying ? 'Playing...' : 'Play Animation'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 20,
    backgroundColor: 'white',
    color: '#333',
  },
  animationArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 10,
  },
  animationText: {
    fontSize: 18,
    color: '#007AFF',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  inputSection: {
    backgroundColor: 'white',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    marginBottom: 10,
  },
  playButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  playButtonDisabled: {
    backgroundColor: '#ccc',
  },
  playButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
