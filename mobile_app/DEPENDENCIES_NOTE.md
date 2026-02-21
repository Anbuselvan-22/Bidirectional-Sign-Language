# Dependencies Note

## TensorFlow and MediaPipe Integration

The following dependencies have been temporarily removed due to version conflicts:
- `@tensorflow/tfjs-react-native` (requires older expo-camera version)
- `@mediapipe/hands` (web-only package, not compatible with React Native)

## Current Status

The app is built with **placeholder implementations** for:
1. **HandTracker** - Structure ready, MediaPipe integration pending
2. **GestureRecognizer** - Structure ready, TensorFlow Lite integration pending

## Integration Plan

### Option 1: Use Backend for ML Processing (Recommended for MVP)
- Keep mobile app lightweight
- Send camera frames to FastAPI backend
- Backend processes with full TensorFlow and MediaPipe
- Mobile app receives predictions

**Pros:**
- No dependency conflicts
- Easier to update models
- Works on all devices
- Better performance on low-end devices

**Cons:**
- Requires internet connection
- Slight latency

### Option 2: Native Module Integration (For Production)
- Create custom native modules for TensorFlow Lite
- Use platform-specific MediaPipe implementations
- Requires native development (Swift/Kotlin)

**Pros:**
- Offline capability
- Lower latency
- Better privacy

**Cons:**
- More complex setup
- Larger app size
- Platform-specific code

### Option 3: Use Compatible Versions (Alternative)
- Downgrade expo-camera to v7.x
- Use older TensorFlow versions
- May lose some Expo features

## Recommended Approach for Now

1. **Start with Backend Processing:**
   ```bash
   cd backend
   python app.py
   ```

2. **Mobile app sends frames to backend:**
   - Camera captures frames
   - Sends to `/predict` endpoint
   - Receives gesture predictions
   - Displays results

3. **Later migrate to on-device** when:
   - App is stable
   - Ready for native module development
   - Need offline capability

## Installation

For now, install without the conflicting dependencies:

```bash
cd mobile_app
npm install
```

Or with legacy peer deps:

```bash
npm install --legacy-peer-deps
```

## Next Steps

1. ✅ Get mobile app UI working
2. ✅ Set up backend with full ML capabilities
3. ✅ Connect mobile app to backend
4. ⏳ Later: Integrate TensorFlow Lite natively

The app structure is ready - we're just using backend processing instead of on-device for now!
