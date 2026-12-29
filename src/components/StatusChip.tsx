import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme/tokens';

type Tone = 'verified' | 'community' | 'confirmed' | 'pending' | 'cancelled' | 'info' | 'primary' | 'dark';

interface Props {
  label: string;
  tone?: Tone;
  icon?: keyof typeof Ionicons.glyphMap;
}

const toneMap: Record<Tone, { bg: string; text: string }> = {
  verified: { bg: colors.successBg, text: colors.success },
  confirmed: { bg: colors.successBg, text: colors.success },
  pending: { bg: colors.warningBg, text: colors.warning },
  cancelled: { bg: colors.dangerBg, text: colors.danger },
  community: { bg: colors.surfaceMuted, text: colors.textSecondary },
  info: { bg: colors.primaryLight, text: colors.primaryDark },
  primary: { bg: colors.primaryLight, text: colors.primary },
  dark: { bg: colors.primaryDark, text: colors.textOnPrimary },
};

export function StatusChip({ label, tone = 'info', icon }: Props) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.chip, { backgroundColor: palette.bg }]}>
      {icon ? <Ionicons name={icon} size={11} color={palette.text} /> : null}
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
