import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface GradientViewProps {
  colors: readonly string[];
  children?: React.ReactNode;
  style?: ViewStyle;
}

// Uses first color as solid when expo-linear-gradient isn't available
export default function GradientView({ colors: gradientColors, children, style }: GradientViewProps) {
  let LinearGradient: React.ComponentType<any>;
  try {
    LinearGradient = require('expo-linear-gradient').LinearGradient;
  } catch {
    return (
      <View style={[StyleSheet.absoluteFill, { backgroundColor: gradientColors[0] }, style]}>
        {children}
      </View>
    );
  }
  return (
    <LinearGradient colors={[...gradientColors]} style={[StyleSheet.absoluteFill, style]}>
      {children ?? null}
    </LinearGradient>
  );
}
