import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { gsap } from 'gsap';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { TabIcon, type TabIconName } from '@/components/tab-icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_META: Record<string, { label: string; icon: TabIconName }> = {
  index: { label: 'Beranda', icon: 'home' },
  history: { label: 'Riwayat', icon: 'history' },
  stats: { label: 'Statistik', icon: 'stats' },
  budget: { label: 'Budget', icon: 'budget' },
};

export function AppTabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const theme = useTheme();
  const [barWidth, setBarWidth] = useState(0);

  const count = state.routes.length;
  const itemWidth = count > 0 ? barWidth / count : 0;

  const indicatorX = useSharedValue(0);
  useEffect(() => {
    indicatorX.value = withSpring(state.index * itemWidth, {
      damping: 18,
      stiffness: 190,
      mass: 0.7,
    });
  }, [state.index, itemWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const fabScale = useSharedValue(1);
  const fabProxy = useRef({ value: 1 });

  function bounce(to: number, ease: string, duration: number) {
    gsap.to(fabProxy.current, {
      value: to,
      duration,
      ease,
      overwrite: true,
      onUpdate: () => {
        fabScale.value = fabProxy.current.value;
      },
    });
  }

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            shadowColor: theme.text,
          },
        ]}
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}>
        {barWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.indicator,
              { width: itemWidth - 10, backgroundColor: theme.accentSoft },
              indicatorStyle,
            ]}
          />
        ) : null}

        {state.routes.map((route, index) => {
          const meta = TAB_META[route.name] ?? { label: route.name, icon: 'home' as TabIconName };
          const focused = state.index === index;
          const color = focused ? theme.accent : theme.textSecondary;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={descriptors[route.key]?.options.tabBarAccessibilityLabel}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={styles.item}>
              <TabBounce focused={focused}>
                <TabIcon name={meta.icon} color={color} size={23} />
              </TabBounce>
              <Text
                style={[
                  styles.label,
                  {
                    color,
                    fontWeight: focused ? '700' : '500',
                  },
                ]}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Animated.View style={[styles.fabWrap, fabStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tambah transaksi"
          onPressIn={() => bounce(0.88, 'power2.out', 0.15)}
          onPressOut={() => bounce(1, 'elastic.out(1, 0.45)', 0.6)}
          onPress={() => router.push('/add')}
          style={[styles.fab, { backgroundColor: theme.accent, shadowColor: theme.accent }]}>
          <View style={styles.plusRow}>
            <View style={[styles.plusBar, styles.plusHorizontal]} />
            <View style={[styles.plusBar, styles.plusVertical]} />
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function TabBounce({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.12 : 1, { damping: 14, stiffness: 220 });
  }, [focused, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: focused ? -1 : 0 }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.three,
  },
  bar: {
    height: 68,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 16,
  },
  indicator: {
    position: 'absolute',
    left: 6,
    top: 8,
    bottom: 8,
    borderRadius: Radius.lg,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: '100%',
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.2,
  },
  fabWrap: {
    position: 'absolute',
    right: Spacing.three + 4,
    top: -70,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  plusRow: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBar: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  plusHorizontal: {
    width: 22,
    height: 2.6,
  },
  plusVertical: {
    width: 2.6,
    height: 22,
  },
});
