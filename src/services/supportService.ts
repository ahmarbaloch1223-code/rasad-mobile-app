import { apiRequest } from '@/services/apiClient';

export type SupportStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'CLOSED';

export interface SupportMessage {
  id: string;
  senderType: 'APP' | 'ADMIN';
  message: string;
  sentAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: SupportStatus;
  createdAt: string;
  messages: SupportMessage[];
}

interface BackendSupportTicket {
  _id: string;
  subject: string;
  category: string;
  status: SupportStatus;
  createdAt: string;
  messages: {
    _id?: string;
    senderType: 'APP' | 'ADMIN';
    message: string;
    sentAt: string;
  }[];
}

function mapTicket(ticket: BackendSupportTicket): SupportTicket {
  return {
    id: ticket._id,
    subject: ticket.subject,
    category: ticket.category,
    status: ticket.status,
    createdAt: ticket.createdAt,
    messages: ticket.messages.map((message, index) => ({
      id: message._id ?? `${ticket._id}:${index}`,
      senderType: message.senderType,
      message: message.message,
      sentAt: message.sentAt,
    })),
  };
}

export const supportService = {
  async list(): Promise<SupportTicket[]> {
    const tickets = await apiRequest<BackendSupportTicket[]>('/app/support/tickets');
    return tickets.map(mapTicket);
  },

  async create(input: { subject: string; category: string; message: string }) {
    const ticket = await apiRequest<BackendSupportTicket>('/app/support/tickets', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return mapTicket(ticket);
  },

  async get(id: string) {
    const ticket = await apiRequest<BackendSupportTicket>(
      `/app/support/tickets/${encodeURIComponent(id)}`,
    );
    return mapTicket(ticket);
  },

  async reply(id: string, message: string) {
    const ticket = await apiRequest<BackendSupportTicket>(
      `/app/support/tickets/${encodeURIComponent(id)}/messages`,
      { method: 'POST', body: JSON.stringify({ message }) },
    );
    return mapTicket(ticket);
  },
};
