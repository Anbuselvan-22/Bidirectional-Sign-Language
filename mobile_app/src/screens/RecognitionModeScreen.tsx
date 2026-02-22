import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CameraView, { CameraViewHandle } from '../components/CameraView';
import RecognitionDisplay from '../components/RecognitionDisplay';
import { predictGesture } from '../services/RecognitionService';
import { colors, spacing, typography } from '../theme';
import { GestureResult } from '../types';

const { height } = Dimensions.get('window');

export default function RecognitionModeScreen() {
  const cameraRef = useRef<CameraViewHandle>(null);
  const [currentText, setCurrentText] = useState('');
  const [currentGesture, setCurrentGesture] = useState<GestureResult | undefined>();
  const [recognitionHistory, setRecognitionHistory] = useState<GestureResult[]>([]);
  const [showResults, setShowResults] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);

  const handleClear = () => {
    setCurrentText('');
    setCurrentGesture(undefined);
    setRecognitionHistory([]);
  };

  const handleDetect = useCallback(async () => {
    const cam = cameraRef.current;
    if (!cam || isDetecting) return;

    setIsDetecting(true);
    try {
      const uri = await cam.captureAsync();
      if (!uri) {
        setIsDetecting(false);
        return;
      }

      const result = await predictGesture(uri);
      setCurrentGesture(result);

      if (result.confidence >= 0.6) {
        setCurrentText((prev) => prev + result.label);
        setRecognitionHistory((h) => [...h.slice(-9), result]);
      }
    } catch (err) {
      console.error('Detection failed:', err);
    } finally {
      setIsDetecting(false);
    }
  }, [isDetecting]);

  return (
    <View style={styles.container}>
      <View style={styles.cameraSection}>
        <CameraView
          ref={cameraRef}
          showHandIndicator={true}
          isActive={true}
          onCapturePress={handleDetect}
        />
        <View style={styles.overlayTop}>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Live</Text>
          </View>
          <Text style={styles.overlayHint}>Tap Detect to recognize gesture</Text>
        </View>
        {isDetecting && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Detecting...</Text>
          </View>
        )}
      </View>

      <View style={styles.resultsPanel}>
        <TouchableOpacity
          onPress={() => setShowResults(!showResults)}
          style={styles.panelToggle}
          activeOpacity={0.8}
        >
          <View style={styles.panelHandle} />
          <Text style={styles.panelToggleText}>
            {showResults ? 'Hide' : 'Show'} Recognition
          </Text>
          <Ionicons
            name={showResults ? 'chevron-down' : 'chevron-up'}
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {showResults && (
          <View style={styles.resultsContent}>
            <RecognitionDisplay
              currentText={currentText}
              currentGesture={currentGesture}
              recognitionHistory={recognitionHistory}
              onClear={handleClear}
              showConfidence={true}
            />
          </View>
        )}

        {!showResults && (
          <View style={styles.collapsedPreview}>
            <Text style={styles.collapsedText} numberOfLines={1}>
              {currentText || 'Tap to expand recognition panel'}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cameraSection: {
    flex: 1,
    minHeight: height * 0.5,
  },
  overlayTop: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  statusText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  overlayHint: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.text,
  },
  resultsPanel: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: { elevation: 16 },
    }),
    minHeight: 80,
  },
  panelToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  panelHandle: {
    position: 'absolute',
    top: spacing.sm,
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  panelToggleText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  resultsContent: {
    flex: 1,
    maxHeight: height * 0.45,
  },
  collapsedPreview: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  collapsedText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
