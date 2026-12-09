import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

type GsapValueOptions = {
  /** Starting value. Omit to continue from where the animation currently is. */
  from?: number;
  to?: number;
  duration?: number;
  delay?: number;
  ease?: string;
  /** Change this to replay the tween (for example a route param or a toggle). */
  replayKey?: string | number;
};

/**
 * Drives a Reanimated shared value with a GSAP tween.
 *
 * GSAP gives us the easing/timeline authoring, while the shared value keeps the
 * animation on the UI thread once it reaches a Reanimated style.
 */
export function useGsapValue({
  from = 0,
  to = 1,
  duration = 0.9,
  delay = 0,
  ease = 'power3.out',
  replayKey = 0,
}: GsapValueOptions = {}): SharedValue<number> {
  const value = useSharedValue(from ?? 0);
  const proxy = useRef({ current: from ?? 0 });

  useEffect(() => {
    const start = from ?? value.value;
    proxy.current.current = start;
    value.value = start;

    const tween = gsap.to(proxy.current, {
      current: to,
      duration,
      delay,
      ease,
      overwrite: true,
      onUpdate: () => {
        value.value = proxy.current.current;
      },
      onComplete: () => {
        value.value = to;
      },
    });

    return () => {
      tween.kill();
    };
  }, [from, to, duration, delay, ease, replayKey, value]);

  return value;
}
