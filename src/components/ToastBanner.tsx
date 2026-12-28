import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme/tokens';
import { useApp } from '../context/AppContext';

export function ToastBanner() {
  const { toast, dismissToast } = useApp();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-24)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;
    translateY.setValue(-24);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        tension: 220,
        friction: 20,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [toast, translateY, opacity]);

  if (!toast) return null;

  const iconName =
    toast.tone === 'success'
      ? 'checkmark-circle'
      : toast.tone === 'warning'
      ? 'alert-circle'
      : 'information-circle';
  const accent =
    toast.tone === 'success'
      ? colors.accent
      : toast.tone === 'warning'
      ? '#E5B454'
      : colors.avatarBlue;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          top: Math.max(insets.top + 8, 16),
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Pressable onPress={dismissToast} style={[styles.banner, shadow.card]}>
        <Ionicons name={iconName} size={18} color={accent} />
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
        <Ionicons name="close" size={16} color={colors.inkOnDarkMuted} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 999,
    alignItems: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.obsidian,
    borderWidth: 1,
    borderColor: colors.obsidianLine,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radius.sm,
    maxWidth: 420,
    width: '100%',
  },
  text: {
    flex: 1,
    color: colors.inkOnDark,
    fontSize: 13,
    fontWeight: '600',
  },
});
