// Nightly App — Cozy Dreamscape Design Tokens

export const C = {
  // Backgrounds
  bg:          '#120D24',   // deepest midnight
  bgMid:       '#180E2E',   // subtle mid layer
  bgSurface:   '#211735',   // elevated surface
  bgCard:      '#2A1E46',   // card base
  bgCardHi:    '#342558',   // card highlight / lifted
  bgCardLow:   '#1D1430',   // card shadow layer
  bgGlass:     'rgba(48,34,72,0.72)', // glass card
  bgOverlay:   'rgba(10,6,22,0.80)',  // modal scrim

  // Accents
  lavender:    '#B98AF5',   // primary accent
  lavenderSoft:'#D9C0FF',   // soft highlight
  lavenderPale:'#EEE4FF',   // text on accent bg
  lilac:       '#C9A6FF',   // mid-tone
  violet:      '#8B5CF6',   // deep accent

  // Text
  textPrimary: '#F4EFFF',
  textSoft:    '#D4C9EE',
  textMuted:   '#9B90B4',
  textDim:     '#5E5478',

  // States
  completedFill: '#7C5CBF',
  completedBg:   'rgba(140,100,220,0.14)',
  completedBorder:'rgba(185,138,245,0.28)',

  // Misc
  danger:      '#F87171',
  success:     '#86EFAC',
  divider:     'rgba(185,138,245,0.10)',
  glow:        'rgba(185,138,245,0.18)',
  glowDeep:    'rgba(139,92,246,0.22)',
  shimmer:     'rgba(255,255,255,0.03)',
  moonGlow:    'rgba(217,192,255,0.12)',
} as const;

export const R = {
  // Radius
  xs:   6,
  sm:   10,
  md:   16,
  lg:   22,
  xl:   28,
  xxl:  36,
  full: 999,
} as const;

export const S = {
  // Spacing
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  xxl:  32,
  xxxl: 48,
} as const;

export const F = {
  // Font sizes
  xxs:  10,
  xs:   12,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  xxl:  30,
  xxxl: 38,
} as const;

// Shadow helpers
export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  cardSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  glow: {
    shadowColor: '#B98AF5',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  glowSm: {
    shadowColor: '#B98AF5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
} as const;

// Legacy compat aliases used by store/icons
export const NightlyColors = {
  bg: C.bg,
  bgSecondary: C.bgMid,
  card: C.bgCard,
  accent: C.lavender,
  accentSoft: C.lavenderSoft,
  accentMuted: C.glow,
  accentMutedBorder: C.completedBorder,
  text: C.textPrimary,
  textSecondary: C.textMuted,
  textMuted: C.textDim,
  completed: C.lavenderSoft,
  completedBg: C.completedBg,
  completedBorder: C.completedBorder,
  danger: C.danger,
  success: C.success,
  divider: C.divider,
  shimmer: C.shimmer,
  moonGlow: C.moonGlow,
} as const;

export const NightlySpacing = S;
export const NightlyRadius  = R;
export const NightlyFont    = F;
