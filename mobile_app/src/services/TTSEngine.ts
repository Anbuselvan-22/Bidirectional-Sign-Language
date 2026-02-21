/**
 * TTSEngine Service
 * Text-to-Speech engine for converting recognized text to audio
 */

import * as Speech from 'expo-speech';
import { TTSOptions } from '../types';

export class TTSEngine {
  private isSpeaking: boolean = false;
  private isInitialized: boolean = false;
  private currentLanguage: string = 'en-US';
  private autoSpeakEnabled: boolean = false;
  private speechQueue: string[] = [];
  private isProcessingQueue: boolean = false;

  /**
   * Initialize TTS with language settings
   * @param language - Language code (e.g., 'en-US', 'hi-IN')
   */
  async initialize(language: string = 'en-US'): Promise<void> {
    try {
      console.log(`TTSEngine: Initializing with language ${language}...`);
      
      // Check if speech is available
      const voices = await Speech.getAvailableVoicesAsync();
      console.log(`TTSEngine: ${voices.length} voices available`);
      
      this.currentLanguage = language;
      this.isInitialized = true;
      
      console.log('TTSEngine: Initialized successfully');
    } catch (error) {
      console.error('TTSEngine: Initialization failed', error);
      throw new Error(`Failed to initialize TTSEngine: ${error}`);
    }
  }

  /**
   * Speak text
   * @param text - Text to speak
   * @param options - Speech options (rate, pitch, volume)
   */
  async speak(text: string, options?: TTSOptions): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('TTSEngine not initialized. Call initialize() first.');
    }

    if (!text || text.trim().length === 0) {
      console.warn('TTSEngine: Empty text provided');
      return;
    }

    try {
      const speechOptions: Speech.SpeechOptions = {
        language: this.currentLanguage,
        pitch: options?.pitch ?? 1.0,
        rate: options?.rate ?? 1.0,
        volume: options?.volume ?? 1.0,
        onStart: () => {
          this.isSpeaking = true;
          console.log(`TTSEngine: Started speaking: "${text}"`);
        },
        onDone: () => {
          this.isSpeaking = false;
          console.log('TTSEngine: Finished speaking');
          this.processNextInQueue();
        },
        onStopped: () => {
          this.isSpeaking = false;
          console.log('TTSEngine: Speech stopped');
        },
        onError: (error) => {
          this.isSpeaking = false;
          console.error('TTSEngine: Speech error', error);
        },
      };

      await Speech.speak(text, speechOptions);
    } catch (error) {
      this.isSpeaking = false;
      console.error('TTSEngine: Failed to speak', error);
      throw new Error(`Speech failed: ${error}`);
    }
  }

  /**
   * Add text to speech queue
   * @param text - Text to queue
   */
  queueSpeech(text: string): void {
    if (!text || text.trim().length === 0) {
      return;
    }

    this.speechQueue.push(text);
    console.log(`TTSEngine: Queued speech (${this.speechQueue.length} in queue)`);

    if (!this.isProcessingQueue && !this.isSpeaking) {
      this.processNextInQueue();
    }
  }

  /**
   * Process next item in speech queue
   */
  private async processNextInQueue(): Promise<void> {
    if (this.speechQueue.length === 0) {
      this.isProcessingQueue = false;
      return;
    }

    this.isProcessingQueue = true;
    const nextText = this.speechQueue.shift();
    
    if (nextText) {
      await this.speak(nextText);
    }
  }

  /**
   * Stop current speech
   */
  stop(): void {
    Speech.stop();
    this.isSpeaking = false;
    this.speechQueue = [];
    this.isProcessingQueue = false;
    console.log('TTSEngine: Stopped and cleared queue');
  }

  /**
   * Check if currently speaking
   */
  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Enable or disable auto-speak mode
   * @param enabled - True to enable auto-speak
   */
  setAutoSpeak(enabled: boolean): void {
    this.autoSpeakEnabled = enabled;
    console.log(`TTSEngine: Auto-speak ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Check if auto-speak is enabled
   */
  isAutoSpeakEnabled(): boolean {
    return this.autoSpeakEnabled;
  }

  /**
   * Set language
   * @param language - Language code (e.g., 'en-US', 'hi-IN')
   */
  setLanguage(language: string): void {
    this.currentLanguage = language;
    console.log(`TTSEngine: Language set to ${language}`);
  }

  /**
   * Get current language
   */
  getLanguage(): string {
    return this.currentLanguage;
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<Speech.Voice[]> {
    try {
      return await Speech.getAvailableVoicesAsync();
    } catch (error) {
      console.error('TTSEngine: Failed to get voices', error);
      return [];
    }
  }

  /**
   * Pause current speech (if supported)
   */
  pause(): void {
    Speech.pause();
    console.log('TTSEngine: Paused');
  }

  /**
   * Resume paused speech (if supported)
   */
  resume(): void {
    Speech.resume();
    console.log('TTSEngine: Resumed');
  }

  /**
   * Check if TTS is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Get queue length
   */
  getQueueLength(): number {
    return this.speechQueue.length;
  }

  /**
   * Clear speech queue
   */
  clearQueue(): void {
    this.speechQueue = [];
    this.isProcessingQueue = false;
    console.log('TTSEngine: Queue cleared');
  }
}

// Export singleton instance
export default new TTSEngine();
