import { apiRequest } from '@/services/apiClient';
import { supportService } from '@/services/supportService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Support service', () => {
  beforeEach(() => request.mockReset());

  it('maps tickets and conversation messages', async () => {
    request.mockResolvedValue([
      {
        _id: 'ticket-1',
        subject: 'Order question',
        category: 'Order',
        status: 'IN_PROGRESS',
        createdAt: '2026-12-07T10:00:00.000Z',
        messages: [
          {
            senderType: 'APP',
            message: 'Where is my order?',
            sentAt: '2026-12-07T10:00:00.000Z',
          },
        ],
      },
    ]);

    await expect(supportService.list()).resolves.toMatchObject([
      {
        id: 'ticket-1',
        subject: 'Order question',
        status: 'IN_PROGRESS',
        messages: [
          {
            id: 'ticket-1:0',
            senderType: 'APP',
            message: 'Where is my order?',
          },
        ],
      },
    ]);
  });

  it('creates a ticket and replies through customer support endpoints', async () => {
    request.mockResolvedValueOnce({
      _id: 'ticket/1',
      subject: 'Help',
      category: 'Order',
      status: 'OPEN',
      createdAt: '2026-12-07T10:00:00.000Z',
      messages: [],
    });
    await supportService.create({
      subject: 'Help',
      category: 'Order',
      message: 'Please help',
    });
    expect(request).toHaveBeenCalledWith('/app/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Help',
        category: 'Order',
        message: 'Please help',
      }),
    });

    request.mockResolvedValueOnce({
      _id: 'ticket/1',
      subject: 'Help',
      category: 'Order',
      status: 'IN_PROGRESS',
      createdAt: '2026-12-07T10:00:00.000Z',
      messages: [],
    });
    await supportService.reply('ticket/1', 'More details');
    expect(request).toHaveBeenCalledWith('/app/support/tickets/ticket%2F1/messages', {
      method: 'POST',
      body: JSON.stringify({ message: 'More details' }),
    });
  });
});
