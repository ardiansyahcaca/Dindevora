import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Radius, Spacing } from '@/constants/theme';

const DURATION = 1150;

/** Branded animated intro that covers the app while the first frame settles. */
export function SplashIntro() {
  const [visible, setVisible] = useState(true);

  const overlayOpacity = useSharedValue(1);
  const markScale = useSharedValue(0.72);
  const markOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.6);
  const taglineProgress = useSharedValue(0);

  useEffect(() => {
    markOpacity.value = withTiming(1, { duration: 420 });
    markScale.value = withSpring(1, { damping: 11, stiffness: 110 });
    glowScale.value = withTiming(1.6, { duration: DURATION });
    taglineProgress.value = withTiming(1, { duration: 700 });

    const timer = setTimeout(() => {
      overlayOpacity.value = withTiming(0, { duration: 420 }, (finished) => {
        if (finished) scheduleOnRN(setVisible, false);
      });
      markScale.value = withTiming(1.12, { duration: 420 });
    }, DURATION);

    return () => clearTimeout(timer);
  }, [overlayOpacity, markOpacity, markScale, glowScale, taglineProgress]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlayOpacity.value }));
  const markStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{ scale: markScale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glowScale.value, [0.6, 1.6], [0.45, 0]),
    transform: [{ scale: glowScale.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineProgress.value,
    transform: [{ translateY: interpolate(taglineProgress.value, [0, 1], [10, 0]) }],
  }));

  if (!visible) return null;

  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, overlayStyle]}>
      <Animated.View style={[styles.glow, glowStyle]} />
      <Animated.View style={[styles.markWrap, markStyle]}>
        <View style={styles.mark}>
          <Text style={styles.markLetter}>D</Text>
        </View>
        <Text style={styles.wordmark}>Dindevora</Text>
      </Animated.View>

      <Animated.Text style={[styles.tagline, taglineStyle]}>
        Kelola uangmu, dengan tenang.
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0A0718',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#6C4CF1',
  },
  markWrap: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  mark: {
    width: 78,
    height: 78,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    experimental_backgroundImage: 'linear-gradient(150deg, #8B6CFF, #5B2FD6)',
  },
  markLetter: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    marginTop: -4,
    letterSpacing: -1,
  },
  wordmark: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  tagline: {
    position: 'absolute',
    bottom: 96,
    color: 'rgba(255,255,255,0.62)',
    fontSize: 13,
    letterSpacing: 0.2,
  },
});
