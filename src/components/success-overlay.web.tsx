import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

type SuccessOverlayProps = {
  visible: boolean;
  label?: string;
};

/** Web fallback for the Lottie success animation. */
export function SuccessOverlay({ visible, label = 'Tersimpan!' }: SuccessOverlayProps) {
  const scale = useSharedValue(0.4);

  useEffect(() => {
    if (!visible) {
      scale.value = 0.4;
      return;
    }
    scale.value = withSpring(1, { damping: 9, stiffness: 140 });
  }, [visible, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  if (!visible) return null;

  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(200)} style={styles.overlay}>
      <Animated.View style={[styles.badge, style]}>
        <Text style={styles.check}>✓</Text>
      </Animated.View>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: 'rgba(6,4,18,0.72)',
    zIndex: 900,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#3AD3A0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    color: '#FFFFFF',
    fontSize: 46,
    fontWeight: '800',
    marginTop: -4,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
