import { router } from 'expo-router';
import { ArrowLeft, MapPin, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/common';
import { AppText, Badge, Button, Card, IconButton, Input, Skeleton } from '@/components/ui';
import { useAddressActions, useAddresses } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function AddressesScreen() {
  const theme = useTheme();
  const addresses = useAddresses();
  const actions = useAddressActions();
  const [label, setLabel] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [line, setLine] = useState('');
  const [city, setCity] = useState('');

  const createAddress = async () => {
    const digits = phone.replace(/\D/g, '');
    if (label.trim().length < 1 || name.trim().length < 2) {
      Alert.alert('Check address details', 'Enter a label and recipient name.');
      return;
    }
    if (!/^3\d{9}$/.test(digits)) {
      Alert.alert('Check phone number', 'Enter a valid Pakistani mobile number.');
      return;
    }
    if (line.trim().length < 5 || city.trim().length < 2) {
      Alert.alert('Check delivery address', 'Enter a complete address and city.');
      return;
    }
    try {
      await actions.create.mutateAsync({
        label,
        name,
        phone: `+92${digits}`,
        line,
        city,
        isDefault: addresses.data?.length === 0,
      });
      setLabel('');
      setName('');
      setPhone('');
      setLine('');
      setCity('');
    } catch (error) {
      Alert.alert(
        'Could not save address',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const makeDefault = async (id: string) => {
    const selected = addresses.data?.find((address) => address.id === id);
    if (!selected) return;
    try {
      await actions.update.mutateAsync({
        id,
        input: { ...selected, isDefault: true },
      });
    } catch (error) {
      Alert.alert(
        'Could not update default address',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const confirmRemove = (id: string) => {
    Alert.alert('Remove this address?', 'This address will be deleted from your account.', [
      { text: 'Keep address', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void actions.remove.mutateAsync(id).catch((error: unknown) => {
            Alert.alert(
              'Could not remove address',
              error instanceof Error ? error.message : 'Please try again.',
            );
          });
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          height: 64,
          paddingHorizontal: theme.spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
        }}
      >
        <IconButton
          label="Go back"
          icon={<ArrowLeft size={20} color={theme.colors.text} />}
          onPress={() => router.back()}
        />
        <AppText variant="title">Saved addresses</AppText>
      </View>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 112 }}>
        <Card elevated style={{ gap: theme.spacing.md }}>
          <AppText variant="heading">Add an address</AppText>
          <Input
            label="Label"
            value={label}
            onChangeText={setLabel}
            maxLength={60}
            placeholder="Shop, home, warehouse"
          />
          <Input
            label="Recipient name"
            value={name}
            onChangeText={setName}
            maxLength={120}
            placeholder="Name"
          />
          <Input
            label="Pakistani mobile number"
            value={phone}
            onChangeText={(value) => setPhone(value.replace(/\D/g, '').slice(-10))}
            keyboardType="phone-pad"
            placeholder="3001234567"
            maxLength={10}
            leading={<AppText variant="label">+92</AppText>}
          />
          <Input
            label="Street address / shop"
            value={line}
            onChangeText={setLine}
            maxLength={240}
            placeholder="Shop number, street, area"
          />
          <Input
            label="City"
            value={city}
            onChangeText={setCity}
            maxLength={100}
            placeholder="Lahore"
          />
          <Button
            fullWidth
            loading={actions.create.isPending}
            disabled={actions.create.isPending}
            onPress={() => void createAddress()}
          >
            Save address
          </Button>
        </Card>

        <AppText variant="heading" style={{ marginTop: theme.spacing.xxl }}>
          Your addresses
        </AppText>
        {addresses.isLoading ? (
          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Skeleton height={120} />
            <Skeleton height={120} />
          </View>
        ) : addresses.isError ? (
          <ErrorState
            message="Saved addresses could not be loaded."
            onRetry={() => void addresses.refetch()}
          />
        ) : addresses.data?.length ? (
          addresses.data.map((address) => (
            <Card key={address.id} ruled style={{ marginTop: theme.spacing.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <MapPin size={18} color={theme.colors.accent} />
                <AppText variant="label" style={{ flex: 1 }}>{address.label}</AppText>
                {address.isDefault ? <Badge tone="success">Default</Badge> : null}
                <IconButton
                  label={`Remove ${address.label}`}
                  icon={<Trash2 size={18} color={theme.colors.danger} />}
                  onPress={() => confirmRemove(address.id)}
                />
              </View>
              <AppText variant="body" style={{ marginTop: theme.spacing.sm }}>
                {address.name} · {address.phone}
              </AppText>
              <AppText tone="secondary">
                {address.line}, {address.city}
              </AppText>
              {!address.isDefault ? (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={actions.update.isPending}
                  disabled={actions.update.isPending}
                  onPress={() => void makeDefault(address.id)}
                  style={{ alignSelf: 'flex-start', marginTop: theme.spacing.sm }}
                >
                  Set as default
                </Button>
              ) : null}
            </Card>
          ))
        ) : (
          <AppText tone="secondary" style={{ marginTop: theme.spacing.md }}>
            No saved addresses yet. The first address you add becomes your default.
          </AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
