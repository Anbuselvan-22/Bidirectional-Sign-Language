import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Camera, CameraType } from 'expo-camera';

interface CameraViewProps {
  onFrameCapture?: (imageData: any) => void;
  showHandIndicator?: boolean;
  isActive?: boolean;
}

export default function CameraView({ 
  onFrameCapture, 
  showHandIndicator = true,
  isActive = true 
}: CameraViewProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const cameraRef = useRef<Camera>(null);
  const frameIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    requestCameraPermission();
    
    return () => {
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isCameraReady && isActive && !isPaused && onFrameCapture) {
      startFrameCapture();
    } else {
      stopFrameCapture();
    }
    
    return () => stopFrameCapture();
  }, [isCameraReady, isActive, isPaused, onFrameCapture]);

  const requestCameraPermission = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
      
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'SignBridge needs camera access to recognize sign language gestures. Please enable camera permissions in your device settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => {
              // TODO: Open device settings
              console.log('Open settings');
            }}
          ]
        );
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      setHasPermission(false);
    }
  };

  const startFrameCapture = () => {
    // Capture frames at 15-30 FPS
    const fps = 20; // Adjustable based on device performance
    const interval = 1000 / fps;
    
    frameIntervalRef.current = setInterval(async () => {
      if (cameraRef.current && onFrameCapture) {
        try {
          // TODO: Capture frame and convert to ImageData
          // const photo = await cameraRef.current.takePictureAsync({
          //   quality: 0.5,
          //   base64: true,
          //   skipProcessing: true,
          // });
          // onFrameCapture(photo);
        } catch (error) {
          console.error('Error capturing frame:', error);
        }
      }
    }, interval);
  };

  const stopFrameCapture = () => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
  };

  const handleCameraReady = () => {
    setIsCameraReady(true);
    console.log('Camera ready');
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.messageText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No access to camera</Text>
        <Text style={styles.errorSubtext}>
          Please enable camera permissions in settings
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={requestCameraPermission}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={CameraType.front}
        onCameraReady={handleCameraReady}
      >
        <View style={styles.overlay}>
          {showHandIndicator && (
            <View style={styles.handIndicator}>
              <Text style={styles.indicatorText}>
                {isPaused ? 'Paused' : 'Position hands here'}
              </Text>
            </View>
          )}
          
          {!isCameraReady && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Initializing camera...</Text>
            </View>
          )}
        </View>
      </Camera>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, isPaused && styles.controlButtonActive]}
          onPress={togglePause}
        >
          <Text style={styles.controlButtonText}>
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handIndicator: {
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.5)',
    borderRadius: 10,
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  indicatorText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  loadingContainer: {
    position: 'absolute',
    top: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  loadingText: {
    color: 'white',
    fontSize: 14,
  },
  controls: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 15,
  },
  controlButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: '#34C759',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubtext: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

