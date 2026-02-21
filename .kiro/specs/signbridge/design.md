# Design Document: SignBridge

## Overview

SignBridge is a mobile application built with React Native/Expo that enables bidirectional communication between sign language users and non-signers. The system architecture consists of three main layers:

1. **Presentation Layer**: React Native UI components for camera display, text output, and sign animations
2. **Processing Layer**: MediaPipe hand tracking and TensorFlow Lite gesture classification running on-device
3. **Optional Backend Layer**: FastAPI service for server-side processing when network is available

The application operates in two modes:
- **Recognition Mode**: Captures hand gestures via camera, extracts landmarks, classifies gestures using ML model, and outputs text/speech
- **Reverse Mode**: Accepts speech/text input and displays corresponding sign language animations

Key design decisions:
- On-device inference using TensorFlow Lite ensures offline capability and low latency
- MediaPipe provides efficient hand landmark extraction with minimal computational overhead
- CNN-LSTM hybrid architecture captures both spatial and temporal features of gestures
- Graceful degradation from backend to on-device processing when network is unavailable

## Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     SignBridge Mobile App                   │
│                    (React Native / Expo)                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │  Recognition     │         │   Reverse Mode   │          │
│  │     Mode         │         │                  │          │
│  │                  │         │                  │          │
│  │ • Camera View    │         │ • Text Input     │          │
│  │ • Text Display   │         │ • Speech Input   │          │
│  │ • Audio Output   │         │ • Animation View │          │
│  └────────┬─────────┘         └────────┬─────────┘          │
│           │                            │                    │
│           └────────────┬───────────────┘                    │
│                        │                                    │
│           ┌────────────▼─────────────┐                      │
│           │   Processing Engine      │                      │
│           ├──────────────────────────┤                      │
│           │ • Hand Tracker           │                      │
│           │   (MediaPipe)            │                      │
│           │ • Gesture Recognizer     │                      │
│           │   (TensorFlow Lite)      │                      │
│           │ • TTS/STT Engines        │                      │
│           │ • Sign Animator          │                      │
│           └────────────┬─────────────┘                      │
│                        │                                    │
└────────────────────────┼────────────────────────────────────┘
                         │
                         │ (Optional)
                         ▼
              ┌──────────────────────┐
              │   Backend Service    │
              │     (FastAPI)        │
              ├──────────────────────┤
              │ • Gesture Prediction │
              │ • Speech-to-Sign     │
              │ • Model Serving      │
              └──────────────────────┘
```

### Data Flow

**Recognition Mode Flow:**
```
Camera Frame → Hand Tracker → Landmark Data → Gesture Recognizer → 
Gesture Label + Confidence → Text Display → TTS Engine → Audio Output
```

**Reverse Mode Flow:**
```
Speech Input → STT Engine → Text → Sign Animator → Animation Sequence
Text Input → Sign Animator → Animation Sequence
```

## Components and Interfaces

### 1. Hand Tracker Component

**Responsibility**: Extract hand landmarks from camera frames using MediaPipe

**Interface**:
```typescript
interface HandTracker {
  // Initialize MediaPipe hand tracking
  initialize(): Promise<void>;
  
  // Process a single frame and extract landmarks
  processFrame(imageData: ImageData): Promise<HandLandmarks[]>;
  
  // Release resources
  dispose(): void;
}

interface HandLandmarks {
  landmarks: Point3D[];  // 21 hand landmarks
  handedness: 'left' | 'right';
  confidence: number;
}

interface Point3D {
  x: number;  // Normalized [0, 1]
  y: number;  // Normalized [0, 1]
  z: number;  // Depth relative to wrist
}
```

**Implementation Details**:
- Uses MediaPipe Hands solution with model complexity set to 1 (full model)
- Processes frames at 15-30 FPS depending on device capability
- Normalizes landmark coordinates to be position and scale invariant
- Detects up to 2 hands simultaneously
- Returns empty array when no hands detected

### 2. Gesture Recognizer Component

**Responsibility**: Classify hand landmarks into ISL gesture labels using TensorFlow Lite model

**Interface**:
```typescript
interface GestureRecognizer {
  // Load TensorFlow Lite model
  loadModel(modelPath: string): Promise<void>;
  
  // Classify gesture from landmark data
  recognizeGesture(landmarks: HandLandmarks[], history?: HandLandmarks[][]): Promise<GestureResult>;
  
  // Get supported gesture labels
  getSupportedGestures(): string[];
}

interface GestureResult {
  label: string;
  confidence: number;
  alternatives?: Array<{label: string; confidence: number}>;
}
```

**Implementation Details**:
- Model architecture: CNN (spatial features) + LSTM (temporal features)
- Input: Flattened landmark coordinates (21 points × 3 dimensions = 63 features per hand)
- For temporal gestures: Uses sliding window of last 30 frames (1-2 seconds at 15-30 FPS)
- Output: Softmax probabilities over 50+ ISL gesture classes
- Confidence threshold: 0.7 for accepting predictions
- Model size: ~10-20 MB (TensorFlow Lite quantized)

### 3. Text-to-Speech Engine

**Responsibility**: Convert recognized text to spoken audio

**Interface**:
```typescript
interface TTSEngine {
  // Initialize TTS with language settings
  initialize(language: string): Promise<void>;
  
  // Speak text
  speak(text: string, options?: TTSOptions): Promise<void>;
  
  // Stop current speech
  stop(): void;
  
  // Check if speaking
  isSpeaking(): boolean;
}

interface TTSOptions {
  rate?: number;      // Speech rate (0.5 - 2.0)
  pitch?: number;     // Voice pitch (0.5 - 2.0)
  volume?: number;    // Volume (0.0 - 1.0)
}
```

**Implementation Details**:
- Uses platform-native TTS (iOS: AVSpeechSynthesizer, Android: TextToSpeech)
- Supports English and Hindi for ISL context
- Queues text for sequential speaking
- Auto-speak mode: speaks each word immediately
- Manual mode: speaks complete sentences on user action

### 4. Speech-to-Text Engine

**Responsibility**: Convert spoken audio to text in reverse mode

**Interface**:
```typescript
interface STTEngine {
  // Initialize STT with language settings
  initialize(language: string): Promise<void>;
  
  // Start listening
  startListening(onResult: (text: string) => void, onError: (error: Error) => void): Promise<void>;
  
  // Stop listening
  stopListening(): void;
  
  // Check if listening
  isListening(): boolean;
}
```

**Implementation Details**:
- Uses platform-native speech recognition (iOS: Speech framework, Android: SpeechRecognizer)
- Provides real-time partial results as user speaks
- Finalizes text when user stops speaking (silence detection)
- Handles multiple languages (English, Hindi)

### 5. Sign Animator Component

**Responsibility**: Display sign language animations for reverse mode

**Interface**:
```typescript
interface SignAnimator {
  // Load animation data
  loadAnimations(animationData: AnimationLibrary): Promise<void>;
  
  // Play animation sequence for text
  playSequence(text: string): Promise<void>;
  
  // Stop current animation
  stop(): void;
  
  // Check if animation is playing
  isPlaying(): boolean;
}

interface AnimationLibrary {
  gestures: Map<string, GestureAnimation>;
  fingerspelling: Map<string, GestureAnimation>;
}

interface GestureAnimation {
  frames: AnimationFrame[];
  duration: number;
}

interface AnimationFrame {
  landmarks: Point3D[];
  timestamp: number;
}
```

**Implementation Details**:
- Pre-recorded animation sequences stored as landmark trajectories
- Renders 3D hand model using landmarks (can use Three.js or similar)
- Supports word-level gestures and letter-level fingerspelling
- Smooth transitions between consecutive gestures
- Fallback to fingerspelling for unknown words

### 6. Backend Service (Optional)

**Responsibility**: Provide server-side gesture prediction and speech-to-sign conversion

**Interface**:
```python
# FastAPI endpoints

@app.post("/predict")
async def predict_gesture(landmarks: LandmarkData) -> GestureResult:
    """Predict gesture from landmark data"""
    pass

@app.post("/speech-to-sign")
async def speech_to_sign(audio: UploadFile) -> SignSequence:
    """Convert speech to sign animation sequence"""
    pass

@app.get("/health")
async def health_check() -> dict:
    """Health check endpoint"""
    pass
```

**Implementation Details**:
- Hosts full-precision TensorFlow model (not quantized)
- Potentially higher accuracy than on-device model
- Handles batch processing for multiple requests
- Returns results within 200ms SLA
- Graceful degradation: app falls back to on-device if backend unavailable

## Data Models

### Landmark Data Structure

```typescript
interface LandmarkData {
  timestamp: number;
  hands: HandLandmarks[];
  frameId: string;
}

// Serialized format for backend communication
interface SerializedLandmarkData {
  timestamp: number;
  hands: Array<{
    landmarks: number[][];  // [[x, y, z], ...]
    handedness: string;
    confidence: number;
  }>;
}
```

### Recognition State

```typescript
interface RecognitionState {
  mode: 'recognition' | 'reverse';
  isProcessing: boolean;
  currentText: string;
  recognitionHistory: GestureResult[];
  confidenceThreshold: number;
  autoSpeakEnabled: boolean;
}
```

### Model Configuration

```typescript
interface ModelConfig {
  modelPath: string;
  inputShape: number[];
  outputClasses: string[];
  confidenceThreshold: number;
  useBackend: boolean;
  backendUrl?: string;
}
```

### Animation Data

```typescript
interface AnimationData {
  word: string;
  type: 'gesture' | 'fingerspelling';
  frames: AnimationFrame[];
  duration: number;
}
```

## Correctness Properties


*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Hand Landmark Extraction Completeness

*For any* video frame containing detected hands, the Hand Tracker should extract exactly 21 landmarks for each detected hand.

**Validates: Requirements 1.3**

### Property 2: Maximum Hand Detection Limit

*For any* video frame, the Hand Tracker should extract landmarks for at most 2 hands, regardless of how many hands are visible in the frame.

**Validates: Requirements 1.5**

### Property 3: Gesture Recognition Output Structure

*For any* landmark data processed by the Gesture Recognizer, the output should contain both a gesture label (string) and a confidence score (number between 0 and 1).

**Validates: Requirements 2.2**

### Property 4: Confidence Threshold Filtering

*For any* gesture recognition result, the result should be accepted if and only if the confidence score is greater than or equal to 0.7.

**Validates: Requirements 2.3, 2.4**

### Property 5: Text Display for Recognized Gestures

*For any* gesture recognized with sufficient confidence, the corresponding text should appear in the display area.

**Validates: Requirements 3.1**

### Property 6: Text Accumulation

*For any* sequence of recognized gestures, the displayed text should be the concatenation of all recognized words in order.

**Validates: Requirements 3.2**

### Property 7: TTS Invocation for Sentences

*For any* complete sentence formed from recognized gestures, the TTS Engine should be invoked with that sentence text.

**Validates: Requirements 3.3**

### Property 8: Auto-Speak Mode Behavior

*For any* recognized word, the TTS Engine should be invoked immediately if and only if auto-speak mode is enabled.

**Validates: Requirements 3.4, 3.5**

### Property 9: Speech-to-Text Conversion

*For any* audio input in reverse mode, the STT Engine should produce corresponding text output.

**Validates: Requirements 4.2**

### Property 10: Text-to-Animation Mapping

*For any* text input in reverse mode, the Sign Animator should retrieve corresponding gesture animations or fingerspelling sequences.

**Validates: Requirements 4.4**

### Property 11: Animation Sequence Order

*For any* text input containing multiple words, the Sign Animator should play animations in the same order as the words appear in the text.

**Validates: Requirements 4.5**

### Property 12: Fingerspelling Fallback

*For any* word that does not have a corresponding gesture animation in the library, the Sign Animator should display that word as a sequence of fingerspelled letters.

**Validates: Requirements 4.6**

### Property 13: Offline Inference

*For any* gesture recognition request when backend mode is disabled, the Gesture Recognizer should perform inference entirely on-device without making network requests.

**Validates: Requirements 5.3**

### Property 14: Training Data Landmark Extraction

*For any* image in the training dataset, the Data Pipeline should extract landmark data using MediaPipe before model training.

**Validates: Requirements 8.2**

### Property 15: Landmark Normalization

*For any* extracted landmark data, the Data Pipeline should normalize the coordinates to be position and scale invariant (values in range [0, 1]).

**Validates: Requirements 8.3**

### Property 16: Model Evaluation Metrics

*For any* trained model evaluated on a test set, the Data Pipeline should report accuracy, precision, and recall metrics.

**Validates: Requirements 8.6**

### Property 17: Backend Mode Landmark Transmission

*For any* gesture recognition request when backend mode is enabled and network is available, the app should send landmark data to the Backend Service.

**Validates: Requirements 9.1**

### Property 18: Network Failure Fallback

*For any* gesture recognition request when backend mode is enabled but network connectivity is lost, the app should automatically fall back to on-device inference.

**Validates: Requirements 9.3**

### Property 19: Backend Disabled Mode

*For any* gesture recognition request when backend mode is disabled, all processing should occur on-device without attempting network communication.

**Validates: Requirements 9.4**

### Property 20: Ambiguous Result Display

*For any* gesture recognition result with multiple high-confidence interpretations, the app should display all interpretations with their respective confidence scores.

**Validates: Requirements 10.4**

### Property 21: Error Resilience

*For any* unexpected error during processing, the app should log the error and continue operation without crashing.

**Validates: Requirements 10.6**

## Error Handling

### Camera and Permission Errors

**Camera Permission Denied**:
- Display clear modal explaining camera access is required for gesture recognition
- Provide button to open device settings
- Disable recognition mode but allow reverse mode to function

**Microphone Permission Denied**:
- Display message explaining speech input requires microphone access
- Disable speech input button in reverse mode
- Allow text input to continue functioning

**Camera Hardware Unavailable**:
- Display error message with troubleshooting steps
- Suggest checking if another app is using the camera
- Provide option to retry camera initialization

### Model Loading Errors

**Model File Missing or Corrupted**:
- Display error message indicating model cannot be loaded
- Prevent access to recognition features
- Log error details for debugging
- Suggest app reinstallation if persistent

**Insufficient Memory**:
- Attempt to load quantized model variant
- Display warning about reduced accuracy
- If still insufficient, disable recognition mode

### Recognition Errors

**Low Confidence Results**:
- Discard results below 0.7 threshold
- Continue processing subsequent frames
- Display "Unclear gesture" indicator if low confidence persists

**Ambiguous Results**:
- Display top 3 predictions with confidence scores
- Allow user to select correct interpretation
- Use selection to improve future predictions (optional learning)

**No Hands Detected**:
- Display visual indicator prompting user to position hands
- Continue processing frames
- No error logged (expected condition)

### Network Errors (Backend Mode)

**Backend Unreachable**:
- Automatically fall back to on-device inference
- Display subtle indicator showing offline mode
- Retry backend connection periodically

**Backend Timeout**:
- Fall back to on-device inference after 200ms timeout
- Log timeout for monitoring
- Continue operation seamlessly

**Invalid Backend Response**:
- Fall back to on-device inference
- Log error with response details
- Display warning if persistent

### Animation Errors (Reverse Mode)

**Animation Data Missing**:
- Fall back to fingerspelling for affected words
- Log missing animations for future addition
- Continue playing available animations

**Animation Playback Failure**:
- Display error message
- Offer to retry animation
- Allow user to continue with next word

### General Error Handling Strategy

1. **Graceful Degradation**: Always provide fallback functionality
2. **User Communication**: Clear, actionable error messages
3. **Logging**: Comprehensive error logging for debugging
4. **Recovery**: Automatic retry and recovery where possible
5. **No Crashes**: Catch all exceptions and handle gracefully

## Testing Strategy

### Dual Testing Approach

SignBridge requires both unit testing and property-based testing to ensure comprehensive correctness:

**Unit Tests**: Verify specific examples, edge cases, and error conditions
- Specific gesture recognition examples
- Permission denial scenarios
- Mode switching behavior
- UI component rendering
- Integration between components

**Property Tests**: Verify universal properties across all inputs
- Landmark extraction for all frame types
- Confidence threshold filtering for all scores
- Text accumulation for all gesture sequences
- Animation ordering for all text inputs
- Offline inference for all gestures

Both testing approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across the input space.

### Property-Based Testing Configuration

**Testing Library**: Use `fast-check` for TypeScript/JavaScript property-based testing

**Test Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `Feature: signbridge, Property {number}: {property_text}`

**Example Property Test Structure**:
```typescript
import fc from 'fast-check';

// Feature: signbridge, Property 1: Hand Landmark Extraction Completeness
test('Hand Tracker extracts exactly 21 landmarks per detected hand', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        x: fc.float({ min: 0, max: 1 }),
        y: fc.float({ min: 0, max: 1 }),
        z: fc.float({ min: -1, max: 1 })
      }), { minLength: 21, maxLength: 21 }),
      (landmarks) => {
        const result = handTracker.processFrame(createFrameWithHands(landmarks));
        expect(result.length).toBeGreaterThan(0);
        result.forEach(hand => {
          expect(hand.landmarks).toHaveLength(21);
        });
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Component-Level Tests**:
- Hand Tracker: Test initialization, frame processing, disposal
- Gesture Recognizer: Test model loading, inference, confidence filtering
- TTS Engine: Test speech synthesis, mode switching, queuing
- STT Engine: Test speech recognition, language support
- Sign Animator: Test animation loading, playback, fingerspelling

**Integration Tests**:
- Recognition mode end-to-end flow
- Reverse mode end-to-end flow
- Mode switching
- Backend fallback behavior
- Permission handling

**Edge Case Tests**:
- Empty frames (no hands)
- Frames with more than 2 hands
- Very low/high confidence scores
- Unknown words in reverse mode
- Network failures during backend mode
- Rapid mode switching

### Test Data Requirements

**Gesture Recognition Testing**:
- Sample ISL gesture images for each supported gesture
- Landmark data extracted from sample images
- Pre-recorded video sequences for temporal gesture testing

**Animation Testing**:
- Animation library with at least 50 gesture animations
- Fingerspelling animations for all letters
- Test text inputs covering known and unknown words

**Performance Testing** (not property-based):
- Frame rate measurement under various device conditions
- Inference latency measurement
- Memory usage profiling
- Battery consumption testing

### Continuous Testing

**Pre-commit Hooks**:
- Run all unit tests
- Run property tests with reduced iterations (10-20)

**CI/CD Pipeline**:
- Run full unit test suite
- Run property tests with full iterations (100+)
- Run integration tests
- Generate coverage reports
- Performance regression tests

**Device Testing**:
- Test on multiple Android devices (various OS versions)
- Test on multiple iOS devices (various OS versions)
- Test on low-end, mid-range, and high-end devices
- Test under various lighting conditions
- Test with different hand sizes and skin tones

