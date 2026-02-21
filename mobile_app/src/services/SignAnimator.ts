/**
 * SignAnimator Service
 * Displays sign language animations for reverse mode
 */

import { AnimationLibrary, GestureAnimation, AnimationFrame } from '../types';

export class SignAnimator {
  private animationLibrary: AnimationLibrary | null = null;
  private isPlaying: boolean = false;
  private isInitialized: boolean = false;
  private currentAnimationIndex: number = 0;
  private animationQueue: string[] = [];
  private onAnimationFrameCallback?: (frame: AnimationFrame) => void;
  private onAnimationCompleteCallback?: () => void;

  /**
   * Load animation data from assets
   * @param animationData - Animation library with gestures and fingerspelling
   */
  async loadAnimations(animationData: AnimationLibrary): Promise<void> {
    try {
      console.log('SignAnimator: Loading animations...');
      
      this.animationLibrary = animationData;
      this.isInitialized = true;
      
      const gestureCount = animationData.gestures.size;
      const fingerspellingCount = animationData.fingerspelling.size;
      
      console.log(`SignAnimator: Loaded ${gestureCount} gestures and ${fingerspellingCount} fingerspelling animations`);
    } catch (error) {
      console.error('SignAnimator: Failed to load animations', error);
      throw new Error(`Failed to load animations: ${error}`);
    }
  }

  /**
   * Play animation sequence for text
   * @param text - Input text to convert to sign animations
   */
  async playSequence(text: string): Promise<void> {
    if (!this.isInitialized || !this.animationLibrary) {
      throw new Error('SignAnimator not initialized. Call loadAnimations() first.');
    }

    if (this.isPlaying) {
      console.warn('SignAnimator: Animation already playing');
      return;
    }

    try {
      // Split text into words
      const words = text.trim().toLowerCase().split(/\s+/);
      
      if (words.length === 0) {
        console.warn('SignAnimator: Empty text provided');
        return;
      }

      console.log(`SignAnimator: Playing sequence for "${text}" (${words.length} words)`);
      
      this.isPlaying = true;
      this.animationQueue = words;
      this.currentAnimationIndex = 0;

      // Play animations sequentially
      await this.playNextAnimation();

    } catch (error) {
      this.isPlaying = false;
      console.error('SignAnimator: Failed to play sequence', error);
      throw error;
    }
  }

  /**
   * Play next animation in queue
   */
  private async playNextAnimation(): Promise<void> {
    if (this.currentAnimationIndex >= this.animationQueue.length) {
      // Sequence complete
      this.isPlaying = false;
      this.animationQueue = [];
      this.currentAnimationIndex = 0;
      
      if (this.onAnimationCompleteCallback) {
        this.onAnimationCompleteCallback();
      }
      
      console.log('SignAnimator: Sequence complete');
      return;
    }

    const word = this.animationQueue[this.currentAnimationIndex];
    
    // Try to find gesture animation
    let animation = this.animationLibrary?.gestures.get(word);
    
    if (animation) {
      // Play gesture animation
      await this.playAnimation(animation, word);
    } else {
      // Fallback to fingerspelling
      console.log(`SignAnimator: No gesture for "${word}", using fingerspelling`);
      await this.playFingerspelling(word);
    }

    // Move to next animation
    this.currentAnimationIndex++;
    await this.playNextAnimation();
  }

  /**
   * Play a single gesture animation
   * @param animation - Gesture animation data
   * @param label - Gesture label
   */
  private async playAnimation(animation: GestureAnimation, label: string): Promise<void> {
    console.log(`SignAnimator: Playing gesture "${label}"`);
    
    // TODO: Render animation frames
    // This would involve:
    // 1. Rendering 3D hand model or 2D sprites
    // 2. Interpolating between frames
    // 3. Displaying at correct frame rate
    
    // Placeholder: Simulate animation duration
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, animation.duration);
    });
  }

  /**
   * Play fingerspelling sequence for word
   * @param word - Word to fingerspell
   */
  private async playFingerspelling(word: string): Promise<void> {
    if (!this.animationLibrary) {
      return;
    }

    console.log(`SignAnimator: Fingerspelling "${word}"`);
    
    // Play each letter
    for (const letter of word) {
      const letterAnimation = this.animationLibrary.fingerspelling.get(letter);
      
      if (letterAnimation) {
        await this.playAnimation(letterAnimation, letter);
        
        // Small pause between letters
        await new Promise(resolve => setTimeout(resolve, 200));
      } else {
        console.warn(`SignAnimator: No fingerspelling for letter "${letter}"`);
      }
    }
  }

  /**
   * Stop current animation
   */
  stop(): void {
    if (!this.isPlaying) {
      return;
    }

    this.isPlaying = false;
    this.animationQueue = [];
    this.currentAnimationIndex = 0;
    
    console.log('SignAnimator: Stopped');
  }

  /**
   * Check if animation is playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Set animation frame callback
   * @param callback - Function to call for each animation frame
   */
  setOnAnimationFrame(callback: (frame: AnimationFrame) => void): void {
    this.onAnimationFrameCallback = callback;
  }

  /**
   * Set animation complete callback
   * @param callback - Function to call when sequence completes
   */
  setOnAnimationComplete(callback: () => void): void {
    this.onAnimationCompleteCallback = callback;
  }

  /**
   * Get available gestures
   */
  getAvailableGestures(): string[] {
    if (!this.animationLibrary) {
      return [];
    }
    return Array.from(this.animationLibrary.gestures.keys());
  }

  /**
   * Get available fingerspelling letters
   */
  getAvailableLetters(): string[] {
    if (!this.animationLibrary) {
      return [];
    }
    return Array.from(this.animationLibrary.fingerspelling.keys());
  }

  /**
   * Check if gesture animation exists
   * @param word - Word to check
   */
  hasGesture(word: string): boolean {
    if (!this.animationLibrary) {
      return false;
    }
    return this.animationLibrary.gestures.has(word.toLowerCase());
  }

  /**
   * Check if fingerspelling exists for letter
   * @param letter - Letter to check
   */
  hasLetter(letter: string): boolean {
    if (!this.animationLibrary) {
      return false;
    }
    return this.animationLibrary.fingerspelling.has(letter.toLowerCase());
  }

  /**
   * Get current animation progress
   */
  getProgress(): { current: number; total: number } {
    return {
      current: this.currentAnimationIndex,
      total: this.animationQueue.length,
    };
  }

  /**
   * Check if animator is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Create placeholder animation library for testing
   */
  static createPlaceholderLibrary(): AnimationLibrary {
    const gestures = new Map<string, GestureAnimation>();
    const fingerspelling = new Map<string, GestureAnimation>();

    // Add placeholder gestures (from your dataset)
    const gestureWords = [
      'hello', 'thank_you', 'please', 'sorry', 'yes', 'no',
      'again', 'agree', 'answer', 'book', 'help', 'home'
    ];

    gestureWords.forEach(word => {
      gestures.set(word, {
        frames: [],
        duration: 1000, // 1 second
      });
    });

    // Add placeholder fingerspelling (a-z)
    for (let i = 0; i < 26; i++) {
      const letter = String.fromCharCode(97 + i); // a-z
      fingerspelling.set(letter, {
        frames: [],
        duration: 500, // 0.5 seconds
      });
    }

    return { gestures, fingerspelling };
  }
}

// Export singleton instance
export default new SignAnimator();
