import { apiRequest } from '@/services/apiClient';
import type { NotificationItem } from '@/types/models';

interface BackendNotification {
  _id: string;
  title: string;
  body: string;
  readAt?: string;
  createdAt: string;
}

function mapNotification(notification: BackendNotification): NotificationItem {
  return {
    id: notification._id,
    title: notification.title,
    body: notification.body,
    time: new Date(notification.createdAt).toLocaleString(),
    unread: !notification.readAt,
  };
}

export const notificationService = {
  async list(): Promise<NotificationItem[]> {
    const notifications = await apiRequest<BackendNotification[]>('/app/notifications');
    return notifications.map(mapNotification);
  },

  async markRead(id: string): Promise<NotificationItem> {
    const notification = await apiRequest<BackendNotification>(
      `/app/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH' },
    );
    return mapNotification(notification);
  },

  async markAllRead(): Promise<void> {
    await apiRequest('/app/notifications/read-all', { method: 'POST' });
  },
};
