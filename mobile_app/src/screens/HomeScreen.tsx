import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, gradients } from '../theme';
import GradientView from '../components/ui/GradientView';
import Card from '../components/ui/Card';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePress = (screen: string) => {
    Animated.timing(scaleAnim, {
      toValue: 0.98,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      navigation.navigate(screen);
      scaleAnim.setValue(1);
    });
  };

  return (
    <View style={styles.container}>
      <GradientView colors={gradients.background}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Hero Section */}
            <View style={styles.hero}>
              <View style={styles.logoContainer}>
                <View style={styles.logoIcon}>
                  <Ionicons name="hand-left" size={48} color={colors.primaryLight} />
                </View>
              </View>
              <Text style={styles.title}>SignBridge</Text>
              <Text style={styles.subtitle}>
                Bridge communication through{'\n'}Indian Sign Language
              </Text>
              <View style={styles.badgeRow}>
                <View style={styles.badge}>
                  <Ionicons name="camera" size={12} color={colors.accent} />
                  <Text style={styles.badgeText}>Real-time</Text>
                </View>
                <View style={styles.badge}>
                  <Ionicons name="language" size={12} color={colors.accent} />
                  <Text style={styles.badgeText}>ISL</Text>
                </View>
                <View style={styles.badge}>
                  <Ionicons name="mic" size={12} color={colors.accent} />
                  <Text style={styles.badgeText}>Speech</Text>
                </View>
              </View>
            </View>

            {/* Mode Cards */}
            <View style={styles.cardsContainer}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handlePress('RecognitionMode')}
                style={styles.cardTouchable}
              >
                <Card variant="elevated" padding="lg" style={styles.modeCard}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.cardIcon, styles.recognitionIcon]}>
                      <Ionicons name="scan" size={28} color={colors.accent} />
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>Recognition Mode</Text>
                      <Text style={styles.cardSubtitle}>
                        Sign → Text & Speech
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
                  </View>
                  <Text style={styles.cardDescription}>
                    Use your camera to recognize Indian Sign Language gestures and convert them to text and speech in real-time.
                  </Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handlePress('ReverseMode')}
                style={styles.cardTouchable}
              >
                <Card variant="elevated" padding="lg" style={styles.modeCard}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.cardIcon, styles.reverseIcon]}>
                      <Ionicons name="volume-high" size={28} color={colors.secondary} />
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>Reverse Mode</Text>
                      <Text style={styles.cardSubtitle}>
                        Speech/Text → Sign
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
                  </View>
                  <Text style={styles.cardDescription}>
                    Speak or type text and watch it converted into sign language animation.
                  </Text>
                </Card>
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Choose a mode to get started</Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </GradientView>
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
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'android' ? spacing.xl : 0,
  },
  content: {
    flex: 1,
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  logoContainer: {
    marginBottom: spacing.lg,
  },
  logoIcon: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  title: {
    ...typography.hero,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  badgeText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardsContainer: {
    flex: 1,
    gap: spacing.md,
  },
  cardTouchable: {
    marginBottom: spacing.md,
  },
  modeCard: {
    borderWidth: 1,
    borderColor: colors.surfaceElevated,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  recognitionIcon: {
    backgroundColor: colors.accentMuted,
  },
  reverseIcon: {
    backgroundColor: colors.secondaryMuted,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 2,
  },
  cardSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  cardDescription: {
    ...typography.bodySmall,
    color: colors.textMuted,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
