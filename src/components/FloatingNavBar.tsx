import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabKey } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';

interface Props {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

const TABS: Array<{
  key: TabKey;
  activeIcon: keyof typeof Ionicons.glyphMap;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}> = [
  { key: 'home', activeIcon: 'home', icon: 'home-outline', label: 'Home' },
  { key: 'discover', activeIcon: 'compass', icon: 'compass-outline', label: 'Discover' },
  { key: 'care', activeIcon: 'medkit', icon: 'medkit-outline', label: 'Care' },
  { key: 'community', activeIcon: 'chatbubbles', icon: 'chatbubbles-outline', label: 'Community' },
  { key: 'profile', activeIcon: 'person', icon: 'person-outline', label: 'Profile' },
];

export function FloatingNavBar({ activeTab, onSelectTab }: Props) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const scales = useRef(TABS.map(() => new Animated.Value(1))).current;
  const activeIndex = Math.max(0, TABS.findIndex((t) => t.key === activeTab));

  const onBarLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  useEffect(() => {
    if (!barWidth) return;
    const slotW = barWidth / TABS.length;
    const targetX = slotW * activeIndex + (slotW - 44) / 2;

    Animated.spring(indicatorX, {
      toValue: targetX,
      tension: 240,
      friction: 24,
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.spring(scales[activeIndex], {
        toValue: 1.12,
        tension: 320,
        friction: 14,
        useNativeDriver: true,
      }),
      Animated.spring(scales[activeIndex], {
        toValue: 1,
        tension: 260,
        friction: 18,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeIndex, barWidth, indicatorX, scales]);

  return (
    <View
      onLayout={onBarLayout}
      style={[
        styles.bar,
        shadow.nav,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      {barWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.activePill, { transform: [{ translateX: indicatorX }] }]}
        />
      ) : null}

      {TABS.map((item, idx) => {
        const active = activeTab === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelectTab(item.key)}
            style={styles.tabBtn}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.label}
          >
            <Animated.View style={[styles.iconWrap, { transform: [{ scale: scales[idx] }] }]}>
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={21}
                color={active ? colors.primary : colors.textSecondary}
              />
            </Animated.View>
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    width: '100%',
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 7,
    left: 0,
    width: 44,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 1,
  },
  iconWrap: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  labelActive: {
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
