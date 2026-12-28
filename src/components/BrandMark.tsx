import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface Props {
  size?: number;
  dark?: boolean;
  showWordmark?: boolean;
}

/**
 * Geometric 4-point emblem inspired by the reference design,
 * representing balanced guidance, community, and care.
 */
export function BrandMark({ size = 26, dark = true, showWordmark = false }: Props) {
  const fill = dark ? colors.inkOnDark : colors.obsidian;
  const cutout = dark ? colors.obsidian : colors.canvas;

  return (
    <View style={styles.row}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect
          x="6"
          y="6"
          width="20"
          height="20"
          rx="4"
          fill={fill}
          transform="rotate(45 16 16)"
        />
        <Path
          d="M16 6.5 C16.9 12.2 19.8 15.1 25.5 16 C19.8 16.9 16.9 19.8 16 25.5 C15.1 19.8 12.2 16.9 6.5 16 C12.2 15.1 15.1 12.2 16 6.5 Z"
          fill={cutout}
        />
      </Svg>
      {showWordmark ? (
        <Text style={[styles.wordmark, { color: dark ? colors.inkOnDark : colors.ink }]}>
          parental assist
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wordmark: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
});
