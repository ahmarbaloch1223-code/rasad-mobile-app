import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/common';
import { AppText, Badge, Button, Card, IconButton, Input, Skeleton } from '@/components/ui';
import { useReplyToSupportTicket, useSupportTicket } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function SupportTicketScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const ticket = useSupportTicket(id);
  const reply = useReplyToSupportTicket(id);
  const [message, setMessage] = useState('');

  const sendReply = async () => {
    const text = message.trim();
    if (!text) {
      Alert.alert('Message required', 'Write a reply before sending.');
      return;
    }
    try {
      await reply.mutateAsync(text);
      setMessage('');
    } catch (error) {
      Alert.alert(
        'Could not send reply',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  if (ticket.isLoading) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg }}
      >
        <Skeleton height={64} />
        <Skeleton height={180} style={{ marginTop: theme.spacing.lg }} />
      </SafeAreaView>
    );
  }
  if (ticket.isError || !ticket.data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <ErrorState
          message="This support ticket could not be loaded."
          onRetry={() => void ticket.refetch()}
        />
      </SafeAreaView>
    );
  }

  const item = ticket.data;
  const canReply = item.status !== 'RESOLVED' && item.status !== 'CLOSED';
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.colors.background }}>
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
        <AppText variant="title" numberOfLines={1} style={{ flex: 1 }}>
          Support ticket
        </AppText>
      </View>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 24 }}>
        <Card elevated>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm }}>
            <AppText variant="heading" style={{ flex: 1 }}>{item.subject}</AppText>
            <Badge tone={item.status === 'RESOLVED' || item.status === 'CLOSED' ? 'success' : 'info'}>
              {item.status.toLowerCase().replaceAll('_', ' ')}
            </Badge>
          </View>
          <AppText variant="caption" tone="secondary" style={{ marginTop: theme.spacing.xs }}>
            {item.category} · {new Date(item.createdAt).toLocaleString()}
          </AppText>
        </Card>
        {item.messages.map((entry) => (
          <Card
            key={entry.id}
            ruled
            style={{
              marginTop: theme.spacing.md,
              alignSelf: entry.senderType === 'APP' ? 'flex-end' : 'stretch',
              maxWidth: entry.senderType === 'APP' ? '92%' : undefined,
              backgroundColor: entry.senderType === 'APP' ? theme.colors.accentSoft : theme.colors.surface,
            }}
          >
            <AppText variant="caption" tone="secondary">
              {entry.senderType === 'APP' ? 'You' : 'Support'} · {new Date(entry.sentAt).toLocaleString()}
            </AppText>
            <AppText variant="body" style={{ marginTop: theme.spacing.xs }}>
              {entry.message}
            </AppText>
          </Card>
        ))}
        {!canReply ? (
          <AppText tone="secondary" style={{ marginTop: theme.spacing.lg }}>
            This ticket is closed. Contact support with a new ticket if you still need help.
          </AppText>
        ) : null}
      </ScrollView>
      {canReply ? (
        <View
          style={{
            padding: theme.spacing.lg,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
            gap: theme.spacing.sm,
          }}
        >
          <Input
            label="Reply"
            value={message}
            onChangeText={setMessage}
            maxLength={2000}
            placeholder="Write a message"
          />
          <Button
            fullWidth
            loading={reply.isPending}
            disabled={reply.isPending}
            onPress={() => void sendReply()}
          >
            Send reply
          </Button>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
