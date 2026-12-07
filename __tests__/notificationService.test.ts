import { apiRequest } from '@/services/apiClient';
import { notificationService } from '@/services/notificationService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Notification service', () => {
  beforeEach(() => request.mockReset());

  it('maps inbox entries and read state from the customer API', async () => {
    request.mockResolvedValue([
      {
        _id: 'notification-1',
        title: 'Order update',
        body: 'Your order is on its way.',
        createdAt: '2026-12-07T08:00:00.000Z',
      },
      {
        _id: 'notification-2',
        title: 'Promotion',
        body: 'A new offer is available.',
        readAt: '2026-12-07T09:00:00.000Z',
        createdAt: '2026-12-07T08:30:00.000Z',
      },
    ]);

    await expect(notificationService.list()).resolves.toEqual([
      {
        id: 'notification-1',
        title: 'Order update',
        body: 'Your order is on its way.',
        time: new Date('2026-12-07T08:00:00.000Z').toLocaleString(),
        unread: true,
      },
      {
        id: 'notification-2',
        title: 'Promotion',
        body: 'A new offer is available.',
        time: new Date('2026-12-07T08:30:00.000Z').toLocaleString(),
        unread: false,
      },
    ]);
    expect(request).toHaveBeenCalledWith('/app/notifications');
  });

  it('marks individual notifications and the entire inbox as read', async () => {
    request.mockResolvedValueOnce({
      _id: 'notification/1',
      title: 'Order update',
      body: 'Delivered.',
      readAt: '2026-12-07T09:00:00.000Z',
      createdAt: '2026-12-07T08:00:00.000Z',
    });

    await expect(notificationService.markRead('notification/1')).resolves.toMatchObject({
      id: 'notification/1',
      unread: false,
    });
    expect(request).toHaveBeenCalledWith('/app/notifications/notification%2F1/read', {
      method: 'PATCH',
    });

    request.mockResolvedValueOnce({ modifiedCount: 2 });
    await expect(notificationService.markAllRead()).resolves.toBeUndefined();
    expect(request).toHaveBeenCalledWith('/app/notifications/read-all', {
      method: 'POST',
    });
  });

  it('propagates inbox API failures', async () => {
    request.mockRejectedValue(new Error('Network unavailable'));

    await expect(notificationService.list()).rejects.toThrow('Network unavailable');
  });
});
