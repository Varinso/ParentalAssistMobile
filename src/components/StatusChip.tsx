import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme/tokens';

type Tone = 'verified' | 'community' | 'confirmed' | 'pending' | 'cancelled' | 'info' | 'pink' | 'dark' | 'accent';

interface Props {
  label: string;
  tone?: Tone;
  icon?: string;
}

const toneMap: Record<Tone, { bg: string; text: string }> = {
  verified: { bg: colors.verifiedBg, text: colors.verified },
  community: { bg: colors.surfaceMuted, text: colors.inkSoft },
  confirmed: { bg: colors.verifiedBg, text: colors.verified },
  pending: { bg: colors.warningBg, text: colors.warning },
  cancelled: { bg: colors.dangerBg, text: colors.danger },
  info: { bg: colors.surfaceMuted, text: colors.inkSoft },
  pink: { bg: colors.accentSoft, text: colors.accentText },
  accent: { bg: colors.accentSoft, text: colors.accentText },
  dark: { bg: colors.obsidian, text: colors.inkOnDark },
};

export function StatusChip({ label, tone = 'info' }: Props) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.chip, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
