// Core type definitions for SignBridge

export interface Point3D {
  x: number;  // Normalized [0, 1]
  y: number;  // Normalized [0, 1]
  z: number;  // Depth relative to wrist
}

export interface HandLandmarks {
  landmarks: Point3D[];  // 21 hand landmarks
  handedness: 'left' | 'right';
  confidence: number;
}

export interface GestureResult {
  label: string;
  confidence: number;
  alternatives?: Array<{ label: string; confidence: number }>;
}

export interface LandmarkData {
  timestamp: number;
  hands: HandLandmarks[];
  frameId: string;
}

export interface RecognitionState {
  mode: 'recognition' | 'reverse';
  isProcessing: boolean;
  currentText: string;
  recognitionHistory: GestureResult[];
  confidenceThreshold: number;
  autoSpeakEnabled: boolean;
}

export interface ModelConfig {
  modelPath: string;
  inputShape: number[];
  outputClasses: string[];
  confidenceThreshold: number;
  useBackend: boolean;
  backendUrl?: string;
}

export interface TTSOptions {
  rate?: number;      // Speech rate (0.5 - 2.0)
  pitch?: number;     // Voice pitch (0.5 - 2.0)
  volume?: number;    // Volume (0.0 - 1.0)
}

export interface AnimationFrame {
  landmarks: Point3D[];
  timestamp: number;
}

export interface GestureAnimation {
  frames: AnimationFrame[];
  duration: number;
}

export interface AnimationLibrary {
  gestures: Map<string, GestureAnimation>;
  fingerspelling: Map<string, GestureAnimation>;
}
