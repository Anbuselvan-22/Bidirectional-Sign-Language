# SignBridge Mobile App - Start Guide

## Issue: Too Many Open Files Error

The app is experiencing an "EMFILE: too many open files" error because Metro bundler is trying to watch the entire project directory, including the `datasets/` folder which contains 14,000+ images.

## Solution Options

### Option 1: Move Datasets Outside Project (Recommended)

Move the datasets folder outside the SignBridge project directory:

```bash
# From SignBridge root directory
cd ..
mv SignBridge/datasets ./ISL_datasets

# Update AI model scripts to point to new location
# Edit ai_model scripts to use: ../../ISL_datasets/
```

Then start the app:
```bash
cd SignBridge/mobile_app
npm start
```

### Option 2: Increase File Limit (Temporary Fix)

Increase the system file limit temporarily:

```bash
# Check current limit
ulimit -n

# Increase limit (macOS)
sudo launchctl limit maxfiles 65536 200000

# Then restart terminal and try:
cd mobile_app
npm start
```

### Option 3: Use Expo Go Without Local Server

1. Install Expo Go app on your phone from App Store/Play Store
2. Create an Expo account at https://expo.dev
3. Run with tunnel mode:

```bash
cd mobile_app
npx expo start --tunnel
```

4. Scan the QR code with Expo Go app

### Option 4: Start from mobile_app Directory Only

The metro.config.js has been configured to exclude datasets. Try:

```bash
# Make sure you're in mobile_app directory
cd mobile_app

# Clear Metro cache
npx expo start --clear

# Or reset everything
rm -rf node_modules
npm install --legacy-peer-deps
npx expo start
```

### Option 5: Use Web Version (Quick Test)

Start the web version which doesn't have file watching issues:

```bash
cd mobile_app
npm start
# Then press 'w' to open in web browser
```

## Current App Status

The mobile app structure is complete with:
- ✅ All services implemented (HandTracker, GestureRecognizer, TTS, STT, SignAnimator)
- ✅ UI components ready (CameraView, RecognitionDisplay, etc.)
- ✅ TypeScript configuration
- ✅ Navigation structure
- ⏳ Needs: Backend integration, testing

## Files Created to Fix Issue

1. `.watchmanconfig` - Excludes datasets from file watching
2. `mobile_app/.watchmanconfig` - Mobile app specific exclusions
3. `mobile_app/metro.config.js` - Metro bundler configuration

## Next Steps After Starting

Once the app starts successfully:

1. **Test on Device/Simulator**:
   - iOS: Press `i` to open iOS simulator
   - Android: Press `a` to open Android emulator
   - Physical device: Scan QR code with Expo Go

2. **Integrate Backend**:
   - Copy AI model to backend
   - Set up prediction endpoints
   - Update mobile app to call backend API

3. **Test Features**:
   - Camera access
   - Gesture recognition (via backend)
   - Text-to-speech
   - Speech-to-text
   - Sign animation

## Recommended Workflow

For development, I recommend:

1. **Move datasets outside project** (Option 1)
2. **Start mobile app** from mobile_app directory
3. **Develop backend separately** in backend directory
4. **Test integration** between mobile app and backend

## Alternative: Develop Backend First

Since the mobile app has file watching issues, you could:

1. Focus on backend integration first
2. Copy the trained model to backend
3. Set up prediction endpoints
4. Test backend with curl/Postman
5. Then integrate with mobile app later

## Backend Quick Start

```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Copy model
cp ../ai_model/models/alphabet_model.h5 models/
cp ../ai_model/models/model_config.json models/

# Start backend
python app.py
```

## Contact

If you continue to have issues, the problem is specifically with Metro bundler's file watching system trying to monitor too many files. The recommended solution is to move the datasets folder outside the project directory.
