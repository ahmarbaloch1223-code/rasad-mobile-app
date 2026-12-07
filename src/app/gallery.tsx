import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  IconButton,
  Input,
  QuantityStepper,
  Sheet,
  Skeleton,
} from '@components/ui';
import { useTheme } from '@theme/ThemeProvider';

export default function ComponentGallery() {
  const theme = useTheme();
  const [quantity, setQuantity] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modeIndex, setModeIndex] = useState(0);
  const modes = ['light', 'dark', 'system'] as const;
  const toggleTheme = () => {
    const next = (modeIndex + 1) % modes.length;
    setModeIndex(next);
    if (modes[next]) theme.setMode(modes[next]);
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.xl, gap: theme.spacing.xl }}>
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <View>
            <AppText variant="display">Gallery</AppText>
            <AppText tone="secondary">Rasad primitives</AppText>
          </View>
          <IconButton
            label="Toggle theme"
            tone="surface"
            icon={<AppText variant="label">Aa</AppText>}
            onPress={toggleTheme}
          />
        </View>
        <Card ruled>
          <AppText variant="heading">Typography & tones</AppText>
          <AppText variant="display" style={{ marginTop: theme.spacing.md }}>
            Ledger display
          </AppText>
          <AppText variant="body" tone="secondary" style={{ marginTop: theme.spacing.sm }}>
            Readable body copy for shop owners.
          </AppText>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: theme.spacing.sm,
              marginTop: theme.spacing.md,
            }}
          >
            <Badge>Neutral</Badge>
            <Badge tone="success">In stock</Badge>
            <Badge tone="warning">Low stock</Badge>
            <Badge tone="danger">Unpaid</Badge>
            <Badge tone="info">New</Badge>
          </View>
        </Card>
        <Card>
          <AppText variant="heading">Buttons</AppText>
          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Button fullWidth>Primary action</Button>
            <Button fullWidth variant="secondary">
              Secondary action
            </Button>
            <Button fullWidth variant="danger">
              Danger action
            </Button>
            <Button fullWidth loading>
              Loading
            </Button>
          </View>
        </Card>
        <Card>
          <AppText variant="heading">Inputs & controls</AppText>
          <View style={{ gap: theme.spacing.lg, marginTop: theme.spacing.md }}>
            <Input label="Shop name" placeholder="Enter shop name" />
            <Input
              label="Phone"
              keyboardType="phone-pad"
              leading={<AppText variant="label">+92</AppText>}
              helper="A 10-digit mobile number"
            />
            <Input label="Address" placeholder="Required" error="Address is required" />
            <QuantityStepper value={quantity} onChange={setQuantity} />
          </View>
        </Card>
        <Card>
          <AppText variant="heading">Loading</AppText>
          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Skeleton height={96} />
            <Skeleton height={18} width="72%" />
            <Skeleton height={18} width="48%" />
          </View>
        </Card>
        <Card elevated>
          <AppText variant="heading">Elevated card</AppText>
          <Divider inset={theme.spacing.lg} />
          <AppText variant="body" tone="secondary" style={{ marginTop: theme.spacing.md }}>
            A surface for contextual, important information.
          </AppText>
        </Card>
        <Button fullWidth onPress={() => setSheetOpen(true)}>
          Open bottom sheet
        </Button>
      </ScrollView>
      <Sheet visible={sheetOpen} onDismiss={() => setSheetOpen(false)}>
        <View style={{ alignItems: 'center', paddingBottom: theme.spacing.lg }}>
          <View
            style={{
              width: 44,
              height: 5,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.border,
            }}
          />
        </View>
        <AppText variant="heading">Bottom sheet</AppText>
        <AppText tone="secondary" style={{ marginVertical: theme.spacing.md }}>
          Purpose-built for quick decisions.
        </AppText>
        <Button fullWidth onPress={() => setSheetOpen(false)}>
          Done
        </Button>
      </Sheet>
    </SafeAreaView>
  );
}
