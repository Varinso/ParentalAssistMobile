export const colors = {
  // Refined editorial neutral palette (restrained, warm, non-AI-looking)
  obsidian: '#1F1F1D',
  obsidianSoft: '#2A2A27',
  obsidianLine: '#353531',

  // Softer warm paper background instead of muddy green-beige
  canvas: '#F2F1EA',
  canvasAlt: '#E9E8DF',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F6F1',
  border: '#E2E0D6',
  borderStrong: '#CCCAC0',

  // Terracotta used sparingly (1 primary action / active indicator per view)
  accent: '#D9612C',
  accentSoft: '#F6E6DE',
  accentText: '#A84216',

  // Crisp ink hierarchy
  ink: '#1A1A18',
  inkSoft: '#4A4A44',
  inkMuted: '#7A7A71',
  inkOnDark: '#F5F4EE',
  inkOnDarkMuted: '#99998F',

  // Subtle semantic tones
  verified: '#2F6F4E',
  verifiedBg: '#E6F2EC',
  warning: '#92600A',
  warningBg: '#F9F0DF',
  danger: '#A63324',
  dangerBg: '#F9E6E3',

  // Muted initials avatars
  avatarBlue: '#D5E0EE',
  avatarGreen: '#D7E5D4',
  avatarSand: '#EAE0CC',
  avatarClay: '#EBD6CC',

  bkash: '#E2136E',
  nagad: '#F26522',
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  sheet: 28,
  pill: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: '#1A1A18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
} as const;
