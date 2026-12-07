import type { PropsWithChildren } from 'react';
import { Modal, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { shadows } from '@theme/shadows';
import { useTheme } from '@theme/ThemeProvider';

type Props = PropsWithChildren<{ visible: boolean; onDismiss: () => void }>;
export function Sheet({ visible, onDismiss, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss sheet"
        onPress={onDismiss}
        style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }}
      >
        <Pressable
          style={[
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radius.xl,
              borderTopRightRadius: theme.radius.xl,
              padding: theme.spacing.xl,
              paddingBottom: insets.bottom + theme.spacing.xl,
              ...shadows.sheet,
            },
          ]}
          onPress={() => undefined}
        >
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
