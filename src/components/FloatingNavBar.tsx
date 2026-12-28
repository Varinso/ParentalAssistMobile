import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabKey } from '../data/types';
import { colors } from '../theme/tokens';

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
  { key: 'discover', activeIcon: 'compass', icon: 'compass-outline', label: 'Explore' },
  { key: 'care', activeIcon: 'calendar', icon: 'calendar-outline', label: 'Care' },
  { key: 'community', activeIcon: 'chatbubbles', icon: 'chatbubbles-outline', label: 'Community' },
  { key: 'profile', activeIcon: 'person', icon: 'person-outline', label: 'Settings' },
];

export function FloatingNavBar({ activeTab, onSelectTab }: Props) {
  const insets = useSafeAreaInsets();
  const isDarkTab = activeTab === 'profile';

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
    const targetX = slotW * activeIndex + (slotW - 28) / 2;

    Animated.spring(indicatorX, {
      toValue: targetX,
      tension: 240,
      friction: 24,
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.spring(scales[activeIndex], {
        toValue: 1.14,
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
        {
          paddingBottom: Math.max(insets.bottom, 10),
          backgroundColor: isDarkTab ? colors.obsidian : colors.surface,
          borderTopColor: isDarkTab ? colors.obsidianLine : colors.border,
        },
      ]}
    >
      {/* Smooth sliding top accent pill */}
      {barWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.topIndicator,
            {
              backgroundColor: isDarkTab ? colors.accent : colors.ink,
              transform: [{ translateX: indicatorX }],
            },
          ]}
        />
      ) : null}

      {TABS.map((item, idx) => {
        const active = activeTab === item.key;
        const activeColor = isDarkTab ? colors.accent : colors.ink;
        const inactiveColor = isDarkTab ? colors.inkOnDarkMuted : colors.inkMuted;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelectTab(item.key)}
            style={styles.tabBtn}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <Animated.View style={{ transform: [{ scale: scales[idx] }] }}>
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={21}
                color={active ? activeColor : inactiveColor}
              />
            </Animated.View>
            <Text
              style={[
                styles.label,
                { color: active ? (isDarkTab ? colors.inkOnDark : colors.ink) : inactiveColor },
                active && styles.labelActive,
              ]}
            >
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
    paddingTop: 11,
    borderTopWidth: 1,
    width: '100%',
    position: 'relative',
  },
  topIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 28,
    height: 2.5,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  labelActive: {
    fontWeight: '700',
  },
});
