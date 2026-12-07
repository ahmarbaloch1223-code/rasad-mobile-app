import type { ViewStyle } from 'react-native';

export const shadows = {
  none: {} as ViewStyle,
  card: {
    shadowColor: '#14242C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  } as ViewStyle,
  sheet: {
    shadowColor: '#14242C',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 12,
  } as ViewStyle,
  overlay: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 16,
  } as ViewStyle,
} as const;
