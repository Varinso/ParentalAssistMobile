import { MD3LightTheme, MD3Theme } from 'react-native-paper';
import { colors, radius } from './tokens';

/**
 * Centralized React Native Paper (MD3) theme mapped to Parental Assist tokens.
 */
export const paperTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: radius.sm,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.textOnPrimary,
    primaryContainer: colors.primaryLight,
    onPrimaryContainer: colors.primaryDark,
    secondary: colors.primaryDark,
    onSecondary: colors.textOnPrimary,
    secondaryContainer: colors.surfaceMuted,
    onSecondaryContainer: colors.text,
    tertiary: colors.catSocial,
    onTertiary: '#FFFFFF',
    tertiaryContainer: colors.catSocialBg,
    onTertiaryContainer: colors.text,
    background: colors.background,
    onBackground: colors.text,
    surface: colors.surface,
    onSurface: colors.text,
    surfaceVariant: colors.surfaceMuted,
    onSurfaceVariant: colors.textSecondary,
    outline: colors.borderStrong,
    outlineVariant: colors.border,
    error: colors.danger,
    onError: '#FFFFFF',
    errorContainer: colors.dangerBg,
    onErrorContainer: colors.danger,
    elevation: {
      level0: 'transparent',
      level1: colors.surface,
      level2: colors.surfaceMuted,
      level3: colors.primaryLight,
      level4: colors.primaryLight,
      level5: colors.primaryMuted,
    },
  },
};
