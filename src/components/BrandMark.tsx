import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface Props {
  size?: number;
  light?: boolean;
  showWordmark?: boolean;
}

export function BrandMark({ size = 28, light = false, showWordmark = false }: Props) {
  const bg = light ? colors.surface : colors.primary;
  const fg = light ? colors.primary : colors.surface;

  return (
    <View style={styles.row}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="2" y="2" width="28" height="28" rx="9" fill={bg} />
        <Path
          d="M16 23.2s-6.2-3.9-6.2-8.2a3.7 3.7 0 0 1 6.2-2.7 3.7 3.7 0 0 1 6.2 2.7c0 4.3-6.2 8.2-6.2 8.2z"
          fill={fg}
        />
      </Svg>
      {showWordmark ? (
        <Text style={[styles.wordmark, { color: light ? colors.surface : colors.text }]}>
          Parental Assist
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
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
