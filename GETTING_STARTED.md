# SignBridge - Getting Started Guide

Complete guide to set up and run the SignBridge application.

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **Expo CLI** (`npm install -g expo-cli`)
- **Android Studio** or **Xcode** (for mobile development)

## 🚀 Quick Start

### 1. AI Model Training

Train the gesture recognition model using your ISL dataset:

```bash
# Navigate to AI model directory
cd ai_model

# Install Python dependencies
pip install -r requirements.txt

# Step 1: Preprocess the datasets
python data_preprocessing.py \
  --input ../datasets/ISL_Alphabets \
  --output ../datasets/landmark_data/alphabets

python data_preprocessing.py \
  --input ../datasets/ISL_Phrases \
  --output ../datasets/landmark_data/phrases

# Step 2: Train the model (alphabets)
python train.py \
  --data ../datasets/landmark_data/alphabets \
  --output models/alphabet_model.h5 \
  --epochs 50 \
  --batch-size 32

# Step 3: Train the model (phrases)
python train.py \
  --data ../datasets/landmark_data/phrases \
  --output models/phrase_model.h5 \
  --epochs 50 \
  --batch-size 32

# Step 4: Evaluate the models
python evaluate.py \
  --model models/alphabet_model.h5 \
  --test-data ../datasets/landmark_data/alphabets

python evaluate.py \
  --model models/phrase_model.h5 \
  --test-data ../datasets/landmark_data/phrases

# Step 5: Convert to TensorFlow Lite
python convert_to_tflite.py \
  --model models/alphabet_model.h5 \
  --output models/alphabet_model.tflite

python convert_to_tflite.py \
  --model models/phrase_model.h5 \
  --output models/phrase_model.tflite
```

### 2. Mobile App Setup

Set up and run the React Native mobile application:

```bash
# Navigate to mobile app directory
cd mobile_app

# Install dependencies
npm install

# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS (macOS only)
npm run ios
```

### 3. Backend Setup (Optional)

Set up the FastAPI backend for server-side processing:

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy trained models to backend
cp ../ai_model/models/*.h5 models/

# Run the server
python app.py
```

The backend will be available at `http://localhost:8000`

## 📊 Dataset Analysis

Analyze your dataset before training:

```bash
cd ai_model
python analyze_dataset.py ../datasets
```

## 🏗️ Project Structure

```
SignBridge/
├── mobile_app/          # React Native/Expo mobile app
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── screens/     # Screen components
│   │   ├── services/    # Business logic (HandTracker, GestureRecognizer, TTSEngine)
│   │   ├── types/       # TypeScript definitions
│   │   └── utils/       # Helper functions
│   └── App.tsx          # Main entry point
│
├── ai_model/            # Model training pipeline
│   ├── train.py         # Training script
│   ├── evaluate.py      # Evaluation script
│   ├── data_preprocessing.py  # Data preprocessing
│   └── convert_to_tflite.py   # TFLite conversion
│
├── backend/             # FastAPI backend (optional)
│   ├── app.py          # Main API
│   ├── routes/         # API routes
│   └── utils/          # Helper functions
│
└── datasets/           # ISL gesture datasets
    ├── ISL_Alphabets/  # 26 alphabet gestures
    └── ISL_Phrases/    # 44 phrase gestures
```

## 🎯 Implementation Status

### ✅ Completed Tasks

1. **Project Setup** - Complete structure and dependencies
2. **HandTracker Service** - MediaPipe integration for landmark extraction
3. **GestureRecognizer Service** - TensorFlow Lite model integration
4. **CameraView Component** - Camera capture with permissions
5. **TTSEngine Service** - Text-to-speech with queue management
6. **Data Preprocessing** - Complete pipeline with normalization
7. **Model Architecture** - CNN model for gesture recognition
8. **Training Pipeline** - Full training with callbacks and metrics
9. **Evaluation Pipeline** - Comprehensive evaluation with visualizations

### 🚧 Next Steps

- Task 4.2: RecognitionDisplay component
- Task 7.1: RecognitionMode screen integration
- Task 8.1: STTEngine service
- Task 9.1: SignAnimator service
- Task 12.1: HomeScreen component

## 📱 Mobile App Features

### Recognition Mode
- Real-time camera capture
- Hand landmark extraction
- Gesture classification
- Text display
- Text-to-speech output

### Reverse Mode (Coming Soon)
- Speech-to-text input
- Text input
- Sign language animation playback

## 🧪 Testing

Run tests for the mobile app:

```bash
cd mobile_app
npm test
```

## 🔧 Configuration

### Model Configuration

Edit `ai_model/models/model_config.json` to adjust:
- Number of classes
- Input shape
- Confidence threshold

### App Configuration

Edit `mobile_app/src/types/index.ts` to adjust:
- Confidence threshold (default: 0.7)
- Frame rate (default: 20 FPS)
- Language settings

## 📈 Training Tips

1. **Data Quality**: Ensure good lighting and clear hand visibility
2. **Batch Size**: Adjust based on available GPU memory
3. **Epochs**: Start with 50, increase if underfitting
4. **Learning Rate**: Default 0.001 works well, adjust if needed
5. **Augmentation**: Consider adding data augmentation for better generalization

## 🐛 Troubleshooting

### Model Training Issues
- **Out of Memory**: Reduce batch size
- **Low Accuracy**: Increase epochs or improve data quality
- **Overfitting**: Add more dropout or reduce model complexity

### Mobile App Issues
- **Camera Not Working**: Check permissions in device settings
- **Slow Performance**: Reduce frame rate or use backend mode
- **Model Not Loading**: Ensure TFLite model is in assets folder

## 📚 Resources

- [MediaPipe Hands Documentation](https://google.github.io/mediapipe/solutions/hands.html)
- [TensorFlow Lite Guide](https://www.tensorflow.org/lite/guide)
- [Expo Camera Documentation](https://docs.expo.dev/versions/latest/sdk/camera/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)

## 🤝 Contributing

See `.kiro/specs/signbridge/` for detailed specifications:
- `requirements.md` - Feature requirements
- `design.md` - Architecture and design
- `tasks.md` - Implementation tasks

## 📄 License

MIT License - See LICENSE file for details
