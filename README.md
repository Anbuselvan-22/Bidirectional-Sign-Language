# SignBridge

A mobile application that enables bidirectional communication between sign language users and non-signers through real-time gesture recognition and sign language animation.

## Features

- **Recognition Mode**: Real-time Indian Sign Language (ISL) gesture recognition with text and speech output
- **Reverse Mode**: Speech/text to sign language animation conversion
- **Offline Capability**: On-device AI processing using TensorFlow Lite
- **Dual Language Support**: English and Hindi
- **Optional Backend**: FastAPI server for enhanced processing

## Tech Stack

- **Mobile App**: React Native / Expo with TypeScript
- **AI/ML**: MediaPipe (hand tracking), TensorFlow Lite (gesture classification)
- **Backend**: FastAPI (Python)
- **Model**: CNN-LSTM hybrid architecture

## Project Structure

```
SignBridge/
├── mobile_app/          # React Native/Expo mobile application
├── backend/             # FastAPI backend service (optional)
├── ai_model/            # Model training and evaluation
├── datasets/            # ISL gesture datasets
├── assets/              # Shared assets (icons, animations)
├── docs/                # Documentation and diagrams
└── README.md
```

## Getting Started

See individual README files in each directory for setup instructions:
- [Mobile App Setup](mobile_app/README.md)
- [Backend Setup](backend/README.md)
- [Model Training](ai_model/README.md)

## Specification

Full project specification available in `.kiro/specs/signbridge/`:
- `requirements.md` - Detailed requirements and acceptance criteria
- `design.md` - Architecture and component design
- `tasks.md` - Implementation task breakdown

## License

MIT
