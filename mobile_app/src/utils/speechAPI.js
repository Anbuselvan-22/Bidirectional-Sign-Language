/**
 * Speech API Helper
 * Utilities for speech-to-text and text-to-speech
 */

import * as Speech from 'expo-speech';

class SpeechAPI {
  constructor() {
    this.isSpeaking = false;
    this.isListening = false;
  }

  /**
   * Text-to-Speech: Convert text to spoken audio
   * @param {string} text - Text to speak
   * @param {Object} options - Speech options (language, rate, pitch)
   */
  async speak(text, options = {}) {
    const {
      language = 'en-US',
      rate = 1.0,
      pitch = 1.0,
      onDone = () => {},
      onError = () => {},
    } = options;

    try {
      this.isSpeaking = true;
      
      await Speech.speak(text, {
        language,
        rate,
        pitch,
        onDone: () => {
          this.isSpeaking = false;
          onDone();
        },
        onStopped: () => {
          this.isSpeaking = false;
        },
        onError: (error) => {
          this.isSpeaking = false;
          onError(error);
        },
      });
    } catch (error) {
      this.isSpeaking = false;
      console.error('Speech error:', error);
      throw error;
    }
  }

  /**
   * Stop current speech
   */
  stop() {
    Speech.stop();
    this.isSpeaking = false;
  }

  /**
   * Check if currently speaking
   */
  getSpeakingStatus() {
    return this.isSpeaking;
  }

  /**
   * Speech-to-Text: Convert audio to text
   * TODO: Implement using platform-native speech recognition
   * @param {Function} onResult - Callback for recognition results
   * @param {Function} onError - Callback for errors
   */
  async startListening(onResult, onError) {
    try {
      this.isListening = true;
      
      // TODO: Implement speech recognition
      // This requires platform-specific implementation
      // iOS: Use Speech framework
      // Android: Use SpeechRecognizer
      
      console.log('Speech recognition not yet implemented');
      onError(new Error('Speech recognition not implemented'));
    } catch (error) {
      this.isListening = false;
      console.error('Speech recognition error:', error);
      onError(error);
    }
  }

  /**
   * Stop listening for speech
   */
  stopListening() {
    this.isListening = false;
    // TODO: Stop speech recognition
  }

  /**
   * Check if currently listening
   */
  getListeningStatus() {
    return this.isListening;
  }
}

export default new SpeechAPI();
