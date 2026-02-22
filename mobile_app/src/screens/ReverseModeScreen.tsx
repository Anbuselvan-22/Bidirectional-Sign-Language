import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import signAnimator, { SignAnimator } from '../services/SignAnimator';
import STTEngine from '../services/STTEngine';
import { colors, spacing, typography } from '../theme';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ReverseModeScreen() {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [animationText, setAnimationText] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    signAnimator.loadAnimations(SignAnimator.createPlaceholderLibrary());
    STTEngine.initialize('en-US');
    return () => signAnimator.stop();
  }, []);

  const handleConvert = async () => {
    const text = inputText.trim();
    if (!text || isPlaying) return;

    setAnimationText(text);
    setIsPlaying(true);

    try {
      signAnimator.playSequence(text);
      Speech.speak(text, {
        language: 'en-US',
        rate: 0.9,
        onDone: () => setIsPlaying(false),
      });
    } catch (err) {
      console.error('Convert error:', err);
      Speech.speak(text, { language: 'en-US', onDone: () => setIsPlaying(false) });
    }
  };

  const handleSpeak = async () => {
    if (isListening) {
      STTEngine.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    try {
      await STTEngine.startListening(
        (text) => {
          setInputText((prev) => (prev ? `${prev} ${text}` : text));
          setIsListening(false);
        },
        () => setIsListening(false)
      );
    } catch (err) {
      console.error('STT error:', err);
      setIsListening(false);
    }
  };

  const suggestions = ['Hello', 'Thank you', 'Please', 'Help', 'Yes', 'No', 'Good morning'];

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Input Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Enter or speak text</Text>
              <Card variant="elevated" padding="lg" style={styles.inputCard}>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Type or use voice input..."
                    placeholderTextColor={colors.textMuted}
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                    maxLength={500}
                  />
                  <TouchableOpacity
                    onPress={handleSpeak}
                    style={[styles.micButton, isListening && styles.micButtonActive]}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isListening ? 'stop' : 'mic'}
                      size={28}
                      color={isListening ? colors.error : colors.text}
                    />
                  </TouchableOpacity>
                </View>
                <Text style={styles.charCount}>{inputText.length}/500</Text>
              </Card>
            </View>

            {/* Quick suggestions */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Quick phrases</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionsRow}
              >
                {suggestions.map((phrase, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => setInputText(phrase)}
                    style={styles.suggestionChip}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.suggestionText}>{phrase}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Convert Button */}
            <Button
              title={isPlaying ? 'Converting...' : 'Convert to Sign Language'}
              onPress={handleConvert}
              disabled={isPlaying}
              loading={isPlaying}
              variant="primary"
              size="lg"
              fullWidth
              icon={<Ionicons name="hand-left" size={22} color={colors.text} />}
              iconPosition="left"
              style={styles.convertButton}
            />

            {/* Animation Preview Area */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sign Animation</Text>
              <Card variant="outlined" padding="xl" style={styles.animationCard}>
                {animationText ? (
                  <View style={styles.animationPlaceholder}>
                    <View style={styles.avatarCircle}>
                      {isPlaying ? (
                        <ActivityIndicator size="large" color={colors.primary} />
                      ) : (
                        <Ionicons name="checkmark-circle" size={48} color={colors.success} />
                      )}
                    </View>
                    <Text style={styles.displayText}>{animationText}</Text>
                    <Text style={styles.animationHint}>
                      {isPlaying ? 'Playing sign + speech...' : 'Tap Convert to replay'}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.emptyState}>
                    <View style={styles.emptyIcon}>
                      <Ionicons name="hand-left-outline" size={56} color={colors.textMuted} />
                    </View>
                    <Text style={styles.emptyTitle}>No animation yet</Text>
                    <Text style={styles.emptySubtitle}>
                      Enter text above and tap Convert to see sign language
                    </Text>
                  </View>
                )}
              </Card>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  inputCard: {
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  textInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    minHeight: 100,
    padding: 0,
  },
  micButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: {
    backgroundColor: colors.error,
  },
  charCount: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'right',
  },
  suggestionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  suggestionChip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  suggestionText: {
    ...typography.bodySmall,
    color: colors.text,
  },
  convertButton: {
    marginBottom: spacing.xl,
  },
  animationCard: {
    minHeight: 220,
  },
  animationPlaceholder: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  displayText: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  animationHint: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIcon: {
    marginBottom: spacing.lg,
    opacity: 0.5,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
});
