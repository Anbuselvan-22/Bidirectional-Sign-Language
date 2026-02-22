/**
 * RecognitionService - Calls backend for gesture prediction or uses demo fallback
 */

import { Platform } from 'react-native';

// Configure backend URL:
// - Web: localhost works
// - Android emulator: 10.0.2.2 = host machine
// - Physical device: Use your computer's IP (e.g. http://192.168.1.x:8000)
const getBackendUrl = () => {
  if (Platform.OS === 'android') return 'http://10.0.2.2:8000';
  if (Platform.OS === 'web') return 'http://localhost:8000';
  return 'http://localhost:8000'; // iOS simulator
};
const BACKEND_URL = getBackendUrl();

export interface PredictResult {
  label: string;
  confidence: number;
  alternatives?: Array<{ label: string; confidence: number }>;
}

const DEMO_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

async function predictFromBackend(imageUri: string): Promise<PredictResult | null> {
  try {
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'capture.jpg',
    } as any);

    const response = await fetch(`${BACKEND_URL}/predict-image`, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      if (response.status === 503) {
        console.log('Backend model not loaded');
        return null;
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      label: data.label,
      confidence: data.confidence,
      alternatives: data.alternatives,
    };
  } catch (error) {
    console.warn('Backend not available:', error);
    return null;
  }
}

function getDemoPrediction(): PredictResult {
  const idx = Math.floor(Math.random() * DEMO_LETTERS.length);
  const label = DEMO_LETTERS[idx];
  const confidence = 0.7 + Math.random() * 0.25;
  const others = DEMO_LETTERS.filter((l) => l !== label)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map((l) => ({ label: l, confidence: 0.1 + Math.random() * 0.3 }));
  return { label, confidence, alternatives: others };
}

export async function predictGesture(imageUri: string): Promise<PredictResult> {
  const backendResult = await predictFromBackend(imageUri);
  if (backendResult) return backendResult;
  return getDemoPrediction();
}

export async function isBackendAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/health`);
    const data = await res.json();
    return data.model_status === 'loaded';
  } catch {
    return false;
  }
}
