import { router } from 'expo-router';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/common';
import { AppText, Badge, Button, Card, IconButton, Input, Skeleton } from '@/components/ui';
import { useCreateSupportTicket, useSupportTickets } from '@/hooks/useOrders';
import { useTheme } from '@/theme/ThemeProvider';

export default function SupportScreen() {
  const theme = useTheme();
  const tickets = useSupportTickets();
  const createTicket = useCreateSupportTicket();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');

  const submit = async () => {
    const values = {
      subject: subject.trim(),
      category: category.trim(),
      message: message.trim(),
    };
    if (!values.subject || !values.category || !values.message) {
      Alert.alert('Missing details', 'Complete all fields before submitting.');
      return;
    }
    try {
      const ticket = await createTicket.mutateAsync(values);
      setSubject('');
      setCategory('');
      setMessage('');
      router.push(`/support/${ticket.id}`);
    } catch (error) {
      Alert.alert(
        'Could not create ticket',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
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
        <AppText variant="title">Help & support</AppText>
      </View>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 112 }}>
        <Card elevated style={{ gap: theme.spacing.md }}>
          <AppText variant="heading">Create a support ticket</AppText>
          <Input
            label="Subject"
            value={subject}
            onChangeText={setSubject}
            maxLength={120}
            placeholder="What do you need help with?"
          />
          <Input
            label="Category"
            value={category}
            onChangeText={setCategory}
            maxLength={60}
            placeholder="Order, account, payment..."
          />
          <Input
            label="Message"
            value={message}
            onChangeText={setMessage}
            maxLength={2000}
            multiline
            textAlignVertical="top"
            placeholder="Describe the issue"
            style={{ minHeight: 100, paddingTop: theme.spacing.md }}
          />
          <Button
            fullWidth
            loading={createTicket.isPending}
            disabled={createTicket.isPending}
            onPress={() => void submit()}
          >
            Submit ticket
          </Button>
        </Card>

        <AppText variant="heading" style={{ marginTop: theme.spacing.xxl }}>
          Your tickets
        </AppText>
        {tickets.isLoading ? (
          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Skeleton height={92} />
            <Skeleton height={92} />
          </View>
        ) : tickets.isError ? (
          <ErrorState
            message="Support tickets could not be loaded."
            onRetry={() => void tickets.refetch()}
          />
        ) : tickets.data?.length ? (
          tickets.data.map((ticket) => (
            <Card
              key={ticket.id}
              ruled
              onPress={() => router.push(`/support/${ticket.id}`)}
              style={{
                marginTop: theme.spacing.sm,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
              }}
            >
              <View style={{ flex: 1 }}>
                <AppText variant="label">{ticket.subject}</AppText>
                <AppText variant="caption" tone="secondary">
                  {ticket.category} · {new Date(ticket.createdAt).toLocaleDateString()}
                </AppText>
              </View>
              <Badge tone={ticket.status === 'RESOLVED' || ticket.status === 'CLOSED' ? 'success' : 'info'}>
                {ticket.status.replaceAll('_', ' ').toLowerCase()}
              </Badge>
              <ChevronRight size={18} color={theme.colors.textSecondary} />
            </Card>
          ))
        ) : (
          <AppText tone="secondary" style={{ marginTop: theme.spacing.md }}>
            You do not have any support tickets yet.
          </AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
