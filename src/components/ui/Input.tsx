import { forwardRef, type ComponentRef } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from './AppText';

import { useTheme } from '@theme/ThemeProvider';

type Props = TextInputProps & {
  label: string;
  error?: string;
  helper?: string;
  leading?: React.ReactNode;
};

export const Input = forwardRef<ComponentRef<typeof TextInput>, Props>(function Input(
  { label, error, helper, leading, style, ...props },
  ref,
) {
  const theme = useTheme();
  return (
    <View>
      <AppText variant="label" style={{ marginBottom: theme.spacing.sm }}>
        {label}
      </AppText>
      <View
        style={{
          minHeight: 52,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: error ? theme.colors.danger : theme.colors.border,
          backgroundColor: theme.colors.surface,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: theme.spacing.lg,
        }}
      >
        {leading ? <View style={{ marginRight: theme.spacing.sm }}>{leading}</View> : null}
        <TextInput
          ref={ref}
          allowFontScaling
          maxFontSizeMultiplier={1.35}
          placeholderTextColor={theme.colors.textSecondary}
          style={[
            { flex: 1, color: theme.colors.text, minHeight: 50 },
            theme.typography.body,
            style,
          ]}
          {...props}
        />
      </View>
      {error || helper ? (
        <AppText
          variant="caption"
          tone={error ? 'danger' : 'secondary'}
          style={{ marginTop: theme.spacing.xs }}
        >
          {error ?? helper}
        </AppText>
      ) : null}
    </View>
  );
});
