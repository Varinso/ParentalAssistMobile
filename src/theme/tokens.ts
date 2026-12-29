export const colors = {
  // Primary soft blue & white design system (Parental Assist Redesign)
  primary: '#3979BB',
  primaryDark: '#234F7D',
  primaryLight: '#EAF2FC',
  primaryMuted: '#C8DDF5',

  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F4FA',
  surfaceGlass: 'rgba(255, 255, 255, 0.86)',

  text: '#172B45',
  textSecondary: '#718096',
  textTertiary: '#94A3B8',
  textOnPrimary: '#FFFFFF',

  border: '#E4EAF2',
  borderStrong: '#CFD9E6',

  // Semantic accents (soft, calm, healthcare-appropriate)
  success: '#257A52',
  successBg: '#E6F4ED',
  warning: '#9A6310',
  warningBg: '#FDF3E1',
  danger: '#B3362C',
  dangerBg: '#FCEBE9',
  info: '#2B6CB0',
  infoBg: '#EAF2FC',

  // Category & avatar soft hues harmonized with soft blue
  avatarBlue: '#DBEAFE',
  avatarTeal: '#D5F0EC',
  avatarIndigo: '#E2E6FA',
  avatarSlate: '#E6ECF3',
  avatarWarm: '#F4E9DC',

  catSpeech: '#3979BB',
  catSpeechBg: '#EAF2FC',
  catSocial: '#2C8A82',
  catSocialBg: '#E6F5F3',
  catMotor: '#5A67B8',
  catMotorBg: '#ECEEFB',
  catNutrition: '#35855A',
  catNutritionBg: '#E7F4EC',
  catCheckup: '#234F7D',
  catCheckupBg: '#E8EFF8',

  bkash: '#E2136E',
  nagad: '#F26522',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  sheet: 28,
  pill: 999,
} as const;

export const typography = {
  hero: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.5, lineHeight: 32 },
  h1: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.4, lineHeight: 28 },
  h2: { fontSize: 18, fontWeight: '700' as const, letterSpacing: -0.2, lineHeight: 24 },
  h3: { fontSize: 16, fontWeight: '600' as const, letterSpacing: -0.1, lineHeight: 22 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  bodyMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  bodyBold: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  micro: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.2, lineHeight: 14 },
} as const;

export const shadow = {
  card: {
    shadowColor: '#172B45',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#172B45',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 18,
    elevation: 6,
  },
  nav: {
    shadowColor: '#172B45',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;
