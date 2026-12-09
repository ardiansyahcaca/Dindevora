import LottieView from 'lottie-react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

type SuccessOverlayProps = {
  visible: boolean;
  label?: string;
};

export function SuccessOverlay({ visible, label = 'Tersimpan!' }: SuccessOverlayProps) {
  if (!visible) return null;

  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(200)} style={styles.overlay}>
      <View style={styles.card}>
        <LottieView
          source={require('@/assets/lottie/success.json')}
          autoPlay
          loop={false}
          style={styles.lottie}
        />
        <Text style={styles.label}>{label}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6,4,18,0.72)',
    zIndex: 900,
  },
  card: {
    alignItems: 'center',
    gap: 4,
  },
  lottie: {
    width: 150,
    height: 150,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
