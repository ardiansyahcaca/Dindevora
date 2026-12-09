import { useEffect } from 'react';
import { StyleSheet, TextInput, type TextStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { rupiahWorklet } from '@/lib/chart-math';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type AnimatedRupiahProps = {
  value: number;
  style?: TextStyle | TextStyle[];
  signed?: boolean;
};

/** Counts a rupiah amount up on the UI thread. */
export function AnimatedRupiah({ value, style, signed = false }: AnimatedRupiahProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(value, { duration: 950, easing: Easing.out(Easing.cubic) });
  }, [value, progress]);

  const animatedProps = useAnimatedProps(() => {
    const amount = Math.round(progress.value);
    const prefix = signed && amount > 0 ? '+' : '';
    return { text: `${prefix}${rupiahWorklet(amount)}` } as never;
  });

  return (
    <AnimatedTextInput
      editable={false}
      underlineColorAndroid="transparent"
      defaultValue={signed && value > 0 ? `+${rupiahWorklet(value)}` : rupiahWorklet(value)}
      animatedProps={animatedProps}
      style={[styles.input, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
    includeFontPadding: false,
  },
});
