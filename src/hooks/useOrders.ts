import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import { cartQueryKey } from '@/hooks/useCart';
import { addressService, type AddressInput } from '@/services/addressService';
import { notificationService } from '@/services/notificationService';
import { apiOrderService, mockOrderService } from '@/services/orderService';
import { supportService } from '@/services/supportService';
import { walletService } from '@/services/walletService';

export const orderQueryKey = (userId: string | undefined, id: string) =>
  ['order', userId, id] as const;
export const orderTimelineQueryKey = (userId: string | undefined, id: string) =>
  ['order-timeline', userId, id] as const;

export function useOrders() {
  const auth = useAuth();
  return useQuery({
    queryKey: ['orders', auth.profile?.id],
    queryFn: () => apiOrderService.listOrders(),
    enabled: auth.isAuthenticated,
  });
}

export function useOrder(id: string) {
  const auth = useAuth();
  return useQuery({
    queryKey: orderQueryKey(auth.profile?.id, id),
    queryFn: () => apiOrderService.getOrder(id),
    enabled: Boolean(id) && auth.isAuthenticated,
  });
}

export function useOrderTimeline(id: string) {
  const auth = useAuth();
  return useQuery({
    queryKey: orderTimelineQueryKey(auth.profile?.id, id),
    queryFn: () => apiOrderService.getTimeline(id),
    enabled: Boolean(id) && auth.isAuthenticated,
  });
}

export function useOrderActions(id: string) {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const orderKey = orderQueryKey(auth.profile?.id, id);
  const ordersKey = ['orders', auth.profile?.id];
  const invalidateOrderState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: orderKey }),
      queryClient.invalidateQueries({ queryKey: ordersKey }),
      queryClient.invalidateQueries({ queryKey: orderTimelineQueryKey(auth.profile?.id, id) }),
    ]);
  };

  const cancel = useMutation({
    mutationFn: () => apiOrderService.cancelOrder(id),
    onSuccess: invalidateOrderState,
  });
  const reorder = useMutation({
    mutationFn: () => apiOrderService.reorder(id),
    onSuccess: async (items) => {
      queryClient.setQueryData(cartQueryKey(auth.profile?.id), items);
    },
  });

  return { cancel, reorder };
}

export function useAddresses() {
  const auth = useAuth();
  return useQuery({
    queryKey: ['addresses', auth.profile?.id],
    queryFn: () => addressService.list(),
    enabled: auth.isAuthenticated,
  });
}

export function useAddressActions() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['addresses', auth.profile?.id];
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey });
  };
  const create = useMutation({
    mutationFn: (input: AddressInput) => addressService.create(input),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: AddressInput }) =>
      addressService.update(id, input),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => addressService.remove(id),
    onSuccess: invalidate,
  });
  return { create, update, remove };
}

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: () => mockOrderService.listTransactions(),
  });
}

export function useWalletSummary() {
  const auth = useAuth();
  return useQuery({
    queryKey: ['wallet-summary', auth.profile?.id],
    queryFn: () => walletService.getSummary(),
    enabled: auth.isAuthenticated,
  });
}

export function useNotifications() {
  const auth = useAuth();
  return useQuery({
    queryKey: ['notifications', auth.profile?.id],
    queryFn: () => notificationService.list(),
    enabled: auth.isAuthenticated,
  });
}

export function useNotificationActions() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['notifications', auth.profile?.id];
  const markRead = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: (notification) => {
      queryClient.setQueryData<Awaited<ReturnType<typeof notificationService.list>>>(
        queryKey,
        (current) => current?.map((item) => item.id === notification.id ? notification : item),
      );
    },
  });
  const markAllRead = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.setQueryData<Awaited<ReturnType<typeof notificationService.list>>>(
        queryKey,
        (current) => current?.map((item) => ({ ...item, unread: false })),
      );
    },
  });

  return { markRead, markAllRead };
}

export const supportTicketsQueryKey = (userId?: string) =>
  ['support-tickets', userId] as const;
export const supportTicketQueryKey = (userId: string | undefined, id: string) =>
  ['support-ticket', userId, id] as const;

export function useSupportTickets() {
  const auth = useAuth();
  return useQuery({
    queryKey: supportTicketsQueryKey(auth.profile?.id),
    queryFn: () => supportService.list(),
    enabled: auth.isAuthenticated,
  });
}

export function useSupportTicket(id: string) {
  const auth = useAuth();
  return useQuery({
    queryKey: supportTicketQueryKey(auth.profile?.id, id),
    queryFn: () => supportService.get(id),
    enabled: Boolean(id) && auth.isAuthenticated,
  });
}

export function useCreateSupportTicket() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: supportService.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: supportTicketsQueryKey(auth.profile?.id),
      });
    },
  });
}

export function useReplyToSupportTicket(id: string) {
  const auth = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (message: string) => supportService.reply(id, message),
    onSuccess: async (ticket) => {
      queryClient.setQueryData(supportTicketQueryKey(auth.profile?.id, id), ticket);
      await queryClient.invalidateQueries({
        queryKey: supportTicketsQueryKey(auth.profile?.id),
      });
    },
  });
}
