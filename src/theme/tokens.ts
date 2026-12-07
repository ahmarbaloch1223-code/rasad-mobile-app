export const palette = {
  ink: '#18261F',
  inkSoft: '#66736C',
  paper: '#F7F8F5',
  canvas: '#EEF1EC',
  citrus: '#F5A623',
  citrusDeep: '#D88916',
  leaf: '#176B4D',
  leafSoft: '#E1EEE7',
  blue: '#3D74B8',
  blueSoft: '#DEE8F5',
  red: '#C94A4A',
  redSoft: '#F7DEDE',
  amber: '#9A6810',
  amberSoft: '#F5E8C8',
  white: '#FFFFFF',
  black: '#0D171C',
  night: '#10191F',
  nightElevated: '#19262E',
  nightSoft: '#263740',
} as const;

export const lightColors = {
  background: palette.paper,
  surface: palette.white,
  surfaceAlt: '#F1F4EF',
  text: palette.ink,
  textSecondary: palette.inkSoft,
  border: '#DFE4DE',
  primary: palette.citrus,
  primaryText: palette.ink,
  accent: palette.leaf,
  accentSoft: palette.leafSoft,
  danger: palette.red,
  dangerSoft: palette.redSoft,
  info: palette.blue,
  infoSoft: palette.blueSoft,
  warning: palette.amber,
  warningSoft: palette.amberSoft,
  shadow: '#14242C',
  overlay: 'rgba(13,23,28,0.48)',
} as const;

export const darkColors = {
  background: palette.night,
  surface: palette.nightElevated,
  surfaceAlt: palette.nightSoft,
  text: '#F7F3EA',
  textSecondary: '#B8C5C9',
  border: '#3A4A52',
  primary: palette.citrus,
  primaryText: palette.ink,
  accent: '#68B897',
  accentSoft: '#23473B',
  danger: '#EB8585',
  dangerSoft: '#4B2929',
  info: '#82ACE1',
  infoSoft: '#293A50',
  warning: '#E7B85B',
  warningSoft: '#4A4028',
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.64)',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  massive: 48,
} as const;
export const radius = { sm: 8, md: 12, lg: 18, xl: 24, pill: 999 } as const;
export const zIndex = { base: 0, raised: 10, header: 20, sheet: 40, modal: 50, toast: 60 } as const;
export const breakpoints = { compact: 360, regular: 600, tablet: 768, wide: 1024 } as const;
export const fontFamilies = {
  display: 'Newsreader_600SemiBold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemiBold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
} as const;
export const typography = {
  displayLarge: { fontFamily: fontFamilies.display, fontSize: 40, lineHeight: 44 },
  display: { fontFamily: fontFamilies.display, fontSize: 32, lineHeight: 36 },
  title: { fontFamily: fontFamilies.bodyBold, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fontFamilies.bodySemiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamilies.body, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: fontFamilies.bodyMedium, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fontFamilies.body, fontSize: 12, lineHeight: 16 },
  numeric: { fontFamily: fontFamilies.bodyBold, fontSize: 15, lineHeight: 20 },
} as const;
export const durations = { fast: 120, normal: 220, slow: 360 } as const;
