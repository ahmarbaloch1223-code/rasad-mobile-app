import type { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme/ThemeProvider';

type Props = PropsWithChildren<{
  scroll?: boolean;
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

export function Screen({ children, scroll = false, centered = false, style }: Props) {
  const theme = useTheme();
  const { isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const contentStyle: ViewStyle = {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: isTablet ? theme.spacing.xxxl : theme.spacing.lg,
  };

  const content = scroll ? (
    <ScrollView
      bounces
      keyboardDismissMode="interactive"
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: insets.bottom + theme.spacing.xxl,
        alignItems: centered ? 'center' : 'stretch',
        justifyContent: centered ? 'center' : 'flex-start',
      }}
      style={contentStyle}
    >
      {children}
    </ScrollView>
  ) : (
    <SafeAreaView
      style={[contentStyle, centered && { alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {children}
    </SafeAreaView>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  );
}
