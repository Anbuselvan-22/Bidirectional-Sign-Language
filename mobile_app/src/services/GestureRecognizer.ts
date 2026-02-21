/**
 * GestureRecognizer Service
 * Classifies hand landmarks into ISL gesture labels using TensorFlow Lite
 */

import { HandLandmarks, GestureResult } from '../types';

// TensorFlow will be added later when integrating the actual model
// import * as tf from '@tensorflow/tfjs';

export class GestureRecognizer {
  private model: any = null;
  private isModelLoaded: boolean = false;
  private gestureLabels: string[] = [];
  private confidenceThreshold: number = 0.7;
  private frameHistory: HandLandmarks[][] = [];
  private maxHistoryLength: number = 30; // ~1-2 seconds at 15-30 FPS

  /**
   * Load TensorFlow Lite model from assets
   * @param modelPath - Path to the model file
   * @param labels - Array of gesture labels
   */
  async loadModel(modelPath: string, labels?: string[]): Promise<void> {
    try {
      console.log('GestureRecognizer: Loading model...');
      
      // TODO: Load actual TFLite model
      // For React Native, we need to use @tensorflow/tfjs-react-native
      // this.model = await tf.loadLayersModel(modelPath);
      
      // Placeholder: Simulate model loading
      this.model = null; // Will be replaced with actual model
      
      // Load or set gesture labels
      if (labels) {
        this.gestureLabels = labels;
      } else {
        // Default labels (will be loaded from model config)
        this.gestureLabels = this.getDefaultLabels();
      }
      
      this.isModelLoaded = true;
      console.log(`GestureRecognizer: Model loaded with ${this.gestureLabels.length} classes`);
    } catch (error) {
      console.error('GestureRecognizer: Model loading failed', error);
      throw new Error(`Failed to load model: ${error}`);
    }
  }

  /**
   * Recognize gesture from landmark data
   * @param landmarks - Array of hand landmarks (1 or 2 hands)
   * @param history - Optional frame history for temporal recognition
   * @returns Gesture result with label, confidence, and alternatives
   */
  async recognizeGesture(
    landmarks: HandLandmarks[],
    history?: HandLandmarks[][]
  ): Promise<GestureResult> {
    if (!this.isModelLoaded || !this.model) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    if (landmarks.length === 0) {
      return {
        label: 'no_hands',
        confidence: 0,
        alternatives: [],
      };
    }

    try {
      // Prepare input tensor
      const inputTensor = this.prepareLandmarksForInference(landmarks);
      
      // TODO: Run actual inference when TensorFlow is integrated
      // const predictions = await this.model.predict(inputTensor) as tf.Tensor;
      // const probabilities = await predictions.data();
      
      // Placeholder: Simulate inference
      const probabilities = this.simulateInference(landmarks);
      
      // Get top predictions
      const result = this.processInferenceResults(probabilities);
      
      // Clean up tensors (when TF is integrated)
      // inputTensor.dispose();
      
      // Update frame history for temporal recognition
      if (history) {
        this.updateFrameHistory(landmarks);
      }
      
      return result;
    } catch (error) {
      console.error('GestureRecognizer: Recognition failed', error);
      throw new Error(`Gesture recognition failed: ${error}`);
    }
  }

  /**
   * Prepare landmarks for model inference
   * @param landmarks - Hand landmarks
   * @returns Input tensor for model
   */
  private prepareLandmarksForInference(landmarks: HandLandmarks[]): any {
    // Use first hand's landmarks (or combine if needed)
    const hand = landmarks[0];
    
    // Flatten landmarks to 1D array [x1, y1, z1, x2, y2, z2, ...]
    const flatLandmarks: number[] = [];
    for (const point of hand.landmarks) {
      flatLandmarks.push(point.x, point.y, point.z);
    }
    
    // Return flattened array (will be converted to tensor when TF is integrated)
    return flatLandmarks;
  }

  /**
   * Process inference results and return top predictions
   * @param probabilities - Model output probabilities
   * @returns Gesture result
   */
  private processInferenceResults(probabilities: Float32Array | number[]): GestureResult {
    // Get top 3 predictions
    const topK = 3;
    const indices = Array.from(probabilities)
      .map((prob, idx) => ({ prob, idx }))
      .sort((a, b) => b.prob - a.prob)
      .slice(0, topK);
    
    const topPrediction = indices[0];
    const alternatives = indices.slice(1).map(item => ({
      label: this.gestureLabels[item.idx] || `gesture_${item.idx}`,
      confidence: item.prob,
    }));
    
    return {
      label: this.gestureLabels[topPrediction.idx] || `gesture_${topPrediction.idx}`,
      confidence: topPrediction.prob,
      alternatives,
    };
  }

  /**
   * Simulate inference for testing (placeholder)
   * @param landmarks - Hand landmarks
   * @returns Simulated probabilities
   */
  private simulateInference(landmarks: HandLandmarks[]): Float32Array {
    // Generate random probabilities for testing
    const numClasses = this.gestureLabels.length;
    const probs = new Float32Array(numClasses);
    
    // Random probabilities that sum to 1
    let sum = 0;
    for (let i = 0; i < numClasses; i++) {
      probs[i] = Math.random();
      sum += probs[i];
    }
    
    // Normalize
    for (let i = 0; i < numClasses; i++) {
      probs[i] /= sum;
    }
    
    return probs;
  }

  /**
   * Update frame history for temporal recognition
   * @param landmarks - Current frame landmarks
   */
  private updateFrameHistory(landmarks: HandLandmarks[]): void {
    this.frameHistory.push(landmarks);
    
    // Keep only last N frames
    if (this.frameHistory.length > this.maxHistoryLength) {
      this.frameHistory.shift();
    }
  }

  /**
   * Get supported gesture labels
   * @returns Array of gesture labels
   */
  getSupportedGestures(): string[] {
    return [...this.gestureLabels];
  }

  /**
   * Get default gesture labels (placeholder)
   * @returns Default labels
   */
  private getDefaultLabels(): string[] {
    // These will be loaded from model config in production
    return [
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
      'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
      'hello', 'thank_you', 'please', 'sorry', 'yes', 'no'
    ];
  }

  /**
   * Set confidence threshold
   * @param threshold - Minimum confidence (0-1)
   */
  setConfidenceThreshold(threshold: number): void {
    if (threshold < 0 || threshold > 1) {
      throw new Error('Confidence threshold must be between 0 and 1');
    }
    this.confidenceThreshold = threshold;
  }

  /**
   * Get confidence threshold
   * @returns Current threshold
   */
  getConfidenceThreshold(): number {
    return this.confidenceThreshold;
  }

  /**
   * Check if model is loaded
   * @returns True if model is ready
   */
  isReady(): boolean {
    return this.isModelLoaded;
  }

  /**
   * Dispose of model and free memory
   */
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.isModelLoaded = false;
    this.frameHistory = [];
    console.log('GestureRecognizer: Disposed');
  }
}

// Export singleton instance
export default new GestureRecognizer();
