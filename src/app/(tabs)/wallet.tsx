import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/common';
import { AppText, Button, Card, Skeleton } from '@/components/ui';
import { useWalletSummary } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function WalletScreen() {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const wallet = useWalletSummary();
  const refresh = async () => {
    setRefreshing(true);
    try {
      await wallet.refetch();
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner visible={false} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 112 }}
      >
        <AppText variant="title">Wallet & credit</AppText>
        <Card
          elevated
          style={{
            marginTop: theme.spacing.lg,
            backgroundColor: '#172D3A',
            minHeight: 180,
            justifyContent: 'space-between',
          }}
        >
          <View>
            <AppText variant="caption" style={{ color: '#F7F3EA' }}>
              Wallet balance
            </AppText>
            <AppText
              variant="displayLarge"
              style={{ color: '#F7F3EA', marginTop: theme.spacing.sm }}
            >
              {wallet.isLoading
                ? '—'
                : `Rs. ${(wallet.data?.walletBalance ?? 0).toLocaleString()}`}
            </AppText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <AppText variant="caption" style={{ color: '#B8C5C9' }}>
                Credit available
              </AppText>
              <AppText variant="label" style={{ color: '#F7F3EA' }}>
                {wallet.isLoading
                  ? '—'
                  : `Rs. ${(wallet.data?.availableCredit ?? 0).toLocaleString()}`}
              </AppText>
            </View>
            <View>
              <AppText variant="caption" style={{ color: '#B8C5C9' }}>
                Credit limit
              </AppText>
              <AppText variant="label" style={{ color: '#F7F3EA' }}>
                {wallet.isLoading
                  ? '—'
                  : `Rs. ${(wallet.data?.creditLimit ?? 0).toLocaleString()}`}
              </AppText>
            </View>
          </View>
        </Card>
        <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.sm }}>
          Credit used: Rs. {(wallet.data?.usedCredit ?? 0).toLocaleString()}
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: theme.spacing.xxl,
          }}
        >
          <AppText variant="heading">Transactions</AppText>
          <AppText variant="label" tone="accent">
            View statement
          </AppText>
        </View>
        {wallet.isLoading ? (
          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Skeleton height={72} />
            <Skeleton height={72} />
          </View>
        ) : wallet.isError ? (
          <View style={{ marginTop: theme.spacing.md }}>
            <AppText tone="danger">Wallet details could not be loaded.</AppText>
            <Button
              variant="secondary"
              onPress={() => void wallet.refetch()}
              style={{ marginTop: theme.spacing.sm }}
            >
              Retry
            </Button>
          </View>
        ) : wallet.data?.transactions.length ? (
          wallet.data.transactions.map((tx) => (
            <Card
              key={tx.id}
              ruled
              style={{
                marginTop: theme.spacing.sm,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <AppText variant="label">{tx.title}</AppText>
                <AppText variant="caption" tone="secondary">
                  {tx.date}
                </AppText>
              </View>
              <AppText variant="numeric" tone={tx.type === 'credit' ? 'accent' : 'danger'}>
                {tx.type === 'credit' ? '+' : '−'} Rs. {tx.amount.toLocaleString()}
              </AppText>
            </Card>
          ))
        ) : (
          <AppText tone="secondary" style={{ marginTop: theme.spacing.md }}>
            No wallet or credit transactions yet.
          </AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
