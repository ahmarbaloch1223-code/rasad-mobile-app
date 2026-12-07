import { apiRequest } from '@/services/apiClient';
import { walletService } from '@/services/walletService';

jest.mock('@/services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const request = jest.mocked(apiRequest);

describe('Wallet service', () => {
  beforeEach(() => request.mockReset());

  it('maps wallet and credit balances and combines entries newest first', async () => {
    request.mockResolvedValueOnce({
      balancePaisa: 250000,
      transactions: [
        {
          _id: 'wallet-entry',
          type: 'TOP_UP',
          amountPaisa: 50000,
          createdAt: '2026-12-07T10:00:00.000Z',
        },
      ],
    });
    request.mockResolvedValueOnce({
      limitPaisa: 1000000,
      availablePaisa: 700000,
      ledger: [
        {
          _id: 'credit-entry',
          type: 'PURCHASE',
          amountPaisa: 100000,
          status: 'OPEN',
          createdAt: '2026-12-07T11:00:00.000Z',
        },
        {
          _id: 'repayment',
          type: 'REPAYMENT',
          amountPaisa: 50000,
          status: 'PAID',
          createdAt: '2026-12-06T11:00:00.000Z',
        },
      ],
    });

    await expect(walletService.getSummary()).resolves.toEqual({
      walletBalance: 2500,
      creditLimit: 10000,
      availableCredit: 7000,
      usedCredit: 3000,
      transactions: [
        {
          id: 'credit:credit-entry',
          title: 'Credit purchase',
          date: new Date('2026-12-07T11:00:00.000Z').toLocaleDateString(),
          amount: 1000,
          type: 'debit',
        },
        {
          id: 'wallet:wallet-entry',
          title: 'Wallet top-up',
          date: new Date('2026-12-07T10:00:00.000Z').toLocaleDateString(),
          amount: 500,
          type: 'credit',
        },
        {
          id: 'credit:repayment',
          title: 'Credit repayment',
          date: new Date('2026-12-06T11:00:00.000Z').toLocaleDateString(),
          amount: 500,
          type: 'credit',
        },
      ],
    });
    expect(request).toHaveBeenNthCalledWith(1, '/app/wallet/summary');
    expect(request).toHaveBeenNthCalledWith(2, '/app/credit/summary');
  });

  it('propagates wallet API failures', async () => {
    request.mockRejectedValue(new Error('Network unavailable'));

    await expect(walletService.getSummary()).rejects.toThrow('Network unavailable');
  });
});
