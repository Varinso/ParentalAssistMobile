import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/tokens';

export interface TabOption<T extends string> {
  key: T;
  label: string;
}

interface Props<T extends string> {
  tabs: TabOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  gap?: number;
  scrollable?: boolean;
}

export function UnderlineTabs<T extends string>({
  tabs,
  activeKey,
  onChange,
  gap = 22,
  scrollable = false,
}: Props<T>) {
  const [layouts, setLayouts] = useState<Record<string, { x: number; width: number }>>({});
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorW = useRef(new Animated.Value(0)).current;
  const initialized = useRef(false);

  const handleLayout = (key: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setLayouts((prev) => {
      const existing = prev[key];
      if (existing && existing.x === x && existing.width === width) return prev;
      return { ...prev, [key]: { x, width } };
    });
  };

  useEffect(() => {
    const target = layouts[activeKey];
    if (!target) return;

    if (!initialized.current) {
      indicatorX.setValue(target.x);
      indicatorW.setValue(target.width);
      initialized.current = true;
      return;
    }

    Animated.parallel([
      Animated.spring(indicatorX, {
        toValue: target.x,
        tension: 260,
        friction: 26,
        useNativeDriver: false,
      }),
      Animated.spring(indicatorW, {
        toValue: target.width,
        tension: 260,
        friction: 26,
        useNativeDriver: false,
      }),
    ]).start();
  }, [activeKey, layouts, indicatorX, indicatorW]);

  const content = (
    <View style={[styles.row, { gap }]}>
      {tabs.map((item) => {
        const active = activeKey === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => onChange(item.key)}
            onLayout={handleLayout(item.key)}
            style={styles.tabBtn}
            hitSlop={6}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          {
            transform: [{ translateX: indicatorX }],
            width: indicatorW,
          },
        ]}
      />
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {content}
      </ScrollView>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    position: 'relative',
    paddingBottom: 10,
  },
  tabBtn: {
    paddingVertical: 2,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  labelActive: {
    fontWeight: '700',
    color: colors.primary,
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
});
