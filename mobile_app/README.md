# SignBridge Mobile App

React Native/Expo mobile application for sign language recognition and translation.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run the app:
```bash
npm run android    # Android device/emulator (requires Android Studio)
npm run web        # Browser (no Android SDK needed)
```

4. Build Android APK (requires [Expo account](https://expo.dev)):
```bash
npm run build:apk
```

**Having issues?** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

## Project Structure

```
mobile_app/
├── src/
│   ├── components/      # Reusable UI components
│   ├── screens/         # Screen components
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── assets/          # Images, animations, models
├── App.tsx              # Main app entry point
├── package.json
└── tsconfig.json
```

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Building (Android only)

Build APK for distribution:
```bash
npm run build:apk
```

Build production AAB (Play Store):
```bash
npm run build
```
