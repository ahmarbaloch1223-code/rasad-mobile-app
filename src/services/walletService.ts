import { apiRequest } from '@/services/apiClient';
import type { Transaction } from '@/types/models';

interface BackendWalletEntry {
  _id: string;
  type: 'TOP_UP' | 'PURCHASE' | 'REFUND' | 'REWARD' | 'ADJUSTMENT';
  amountPaisa: number;
  reference?: string;
  createdAt: string;
}

interface BackendCreditEntry {
  _id: string;
  type: 'PURCHASE' | 'REPAYMENT' | 'ADJUSTMENT';
  amountPaisa: number;
  reference?: string;
  status: 'OPEN' | 'PAID' | 'OVERDUE';
  dueDate?: string;
  createdAt: string;
}

interface WalletSummaryResponse {
  balancePaisa: number;
  transactions: BackendWalletEntry[];
}

interface CreditSummaryResponse {
  limitPaisa: number;
  availablePaisa: number;
  ledger: BackendCreditEntry[];
}

export interface CustomerWalletSummary {
  walletBalance: number;
  creditLimit: number;
  availableCredit: number;
  usedCredit: number;
  transactions: Transaction[];
}

function titleForWalletEntry(entry: BackendWalletEntry): string {
  if (entry.reference) return entry.reference;
  switch (entry.type) {
    case 'TOP_UP':
      return 'Wallet top-up';
    case 'PURCHASE':
      return 'Wallet purchase';
    case 'REFUND':
      return 'Wallet refund';
    case 'REWARD':
      return 'Reward';
    case 'ADJUSTMENT':
      return 'Wallet adjustment';
  }
}

function titleForCreditEntry(entry: BackendCreditEntry): string {
  if (entry.reference) return entry.reference;
  return entry.type === 'PURCHASE'
    ? 'Credit purchase'
    : entry.type === 'REPAYMENT'
      ? 'Credit repayment'
      : 'Credit adjustment';
}

export const walletService = {
  async getSummary(): Promise<CustomerWalletSummary> {
    const [wallet, credit] = await Promise.all([
      apiRequest<WalletSummaryResponse>('/app/wallet/summary'),
      apiRequest<CreditSummaryResponse>('/app/credit/summary'),
    ]);

    const transactions: Transaction[] = [
      ...wallet.transactions.map((entry) => ({
        createdAt: entry.createdAt,
        transaction: {
          id: `wallet:${entry._id}`,
          title: titleForWalletEntry(entry),
          date: new Date(entry.createdAt).toLocaleDateString(),
          amount: entry.amountPaisa / 100,
          type: entry.type === 'PURCHASE' ? ('debit' as const) : ('credit' as const),
        },
      })),
      ...credit.ledger.map((entry) => ({
        createdAt: entry.createdAt,
        transaction: {
          id: `credit:${entry._id}`,
          title: titleForCreditEntry(entry),
          date: new Date(entry.createdAt).toLocaleDateString(),
          amount: entry.amountPaisa / 100,
          type: entry.type === 'PURCHASE' ? ('debit' as const) : ('credit' as const),
        },
      })),
    ]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .map(({ transaction }) => transaction);

    return {
      walletBalance: wallet.balancePaisa / 100,
      creditLimit: credit.limitPaisa / 100,
      availableCredit: credit.availablePaisa / 100,
      usedCredit: (credit.limitPaisa - credit.availablePaisa) / 100,
      transactions,
    };
  },
};
