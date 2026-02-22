/**
 * STTEngine Service
 * Speech-to-Text engine for converting audio to text in reverse mode
 */

import { Platform } from 'react-native';

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
}

export class STTEngine {
  private isListening: boolean = false;
  private isInitialized: boolean = false;
  private currentLanguage: string = 'en-US';
  private recognitionInstance: any = null;
  private onResultCallback?: (text: string) => void;
  private onErrorCallback?: (error: Error) => void;
  private partialResults: string[] = [];

  /**
   * Initialize STT with language settings
   * @param language - Language code (e.g., 'en-US', 'hi-IN')
   */
  async initialize(language: string = 'en-US'): Promise<void> {
    try {
      console.log(`STTEngine: Initializing with language ${language}...`);
      
      // TODO: Initialize platform-native speech recognition
      // iOS: Use Speech framework via native module
      // Android: Use SpeechRecognizer via native module
      
      // For now, this is a placeholder
      // In production, you would use:
      // - expo-speech (limited STT support)
      // - react-native-voice
      // - Custom native module
      
      this.currentLanguage = language;
      this.isInitialized = true;
      
      console.log('STTEngine: Initialized successfully');
      console.warn('STTEngine: Using placeholder implementation. Real STT requires native module.');
    } catch (error) {
      console.error('STTEngine: Initialization failed', error);
      throw new Error(`Failed to initialize STTEngine: ${error}`);
    }
  }

  /**
   * Start listening for speech
   * @param onResult - Callback for recognition results
   * @param onError - Callback for errors
   */
  async startListening(
    onResult: (text: string) => void,
    onError: (error: Error) => void
  ): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('STTEngine not initialized. Call initialize() first.');
    }

    if (this.isListening) {
      console.warn('STTEngine: Already listening');
      return;
    }

    try {
      this.onResultCallback = onResult;
      this.onErrorCallback = onError;
      this.isListening = true;
      this.partialResults = [];

      // Web: Use Web Speech API
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognitionAPI) {
          const recognition = new SpeechRecognitionAPI();
          recognition.continuous = false;
          recognition.interimResults = true;
          recognition.lang = this.currentLanguage;
          recognition.onresult = (e: any) => {
            const transcript = Array.from(e.results)
              .map((r: any) => r[0].transcript)
              .join('');
            if (transcript && this.onResultCallback) {
              this.onResultCallback(transcript);
            }
          };
          recognition.onerror = (e: any) => {
            if (e.error !== 'aborted' && this.onErrorCallback) {
              this.onErrorCallback(new Error(e.error));
            }
            this.stopListening();
          };
          recognition.onend = () => this.stopListening();
          this.recognitionInstance = recognition;
          recognition.start();
          return;
        }
      }

      // Fallback: Simulate recognition after 2 seconds
      setTimeout(() => {
        if (this.isListening && this.onResultCallback) {
          this.onResultCallback('Say something to test (Web Speech API not available)');
          this.stopListening();
        }
      }, 2000);

    } catch (error) {
      this.isListening = false;
      console.error('STTEngine: Failed to start listening', error);
      if (this.onErrorCallback) {
        this.onErrorCallback(error as Error);
      }
      throw error;
    }
  }

  /**
   * Stop listening for speech
   */
  stopListening(): void {
    if (!this.isListening) {
      return;
    }

    try {
      if (this.recognitionInstance?.stop) {
        this.recognitionInstance.stop();
      }
      this.recognitionInstance = null;
      this.isListening = false;
      this.partialResults = [];
      
      console.log('STTEngine: Stopped listening');
    } catch (error) {
      console.error('STTEngine: Error stopping recognition', error);
    }
  }

  /**
   * Handle partial results (real-time transcription)
   * @param text - Partial transcription text
   */
  private handlePartialResult(text: string): void {
    if (this.onResultCallback) {
      this.onResultCallback(text);
    }
  }

  /**
   * Handle final result (complete transcription)
   * @param text - Final transcription text
   */
  private handleFinalResult(text: string): void {
    if (this.onResultCallback) {
      this.onResultCallback(text);
    }
    this.partialResults = [];
  }

  /**
   * Check if currently listening
   */
  getIsListening(): boolean {
    return this.isListening;
  }

  /**
   * Set language
   * @param language - Language code (e.g., 'en-US', 'hi-IN')
   */
  setLanguage(language: string): void {
    this.currentLanguage = language;
    console.log(`STTEngine: Language set to ${language}`);
  }

  /**
   * Get current language
   */
  getLanguage(): string {
    return this.currentLanguage;
  }

  /**
   * Check if STT is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Check if speech recognition is available on device
   */
  async isAvailable(): Promise<boolean> {
    try {
      // TODO: Check if speech recognition is available
      // iOS: SFSpeechRecognizer.authorizationStatus()
      // Android: SpeechRecognizer.isRecognitionAvailable()
      
      return true; // Placeholder
    } catch (error) {
      console.error('STTEngine: Error checking availability', error);
      return false;
    }
  }

  /**
   * Request microphone permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      // TODO: Request microphone permissions
      // Use expo-av or react-native-permissions
      
      console.log('STTEngine: Microphone permissions granted (placeholder)');
      return true;
    } catch (error) {
      console.error('STTEngine: Permission request failed', error);
      return false;
    }
  }

  /**
   * Get partial results
   */
  getPartialResults(): string[] {
    return [...this.partialResults];
  }

  /**
   * Clear partial results
   */
  clearPartialResults(): void {
    this.partialResults = [];
  }
}

// Export singleton instance
export default new STTEngine();
