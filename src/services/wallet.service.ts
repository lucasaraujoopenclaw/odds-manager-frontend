import { apiClient } from './api';
import type { 
  Wallet, 
  Transaction, 
  TransactionType, 
  WalletStatistics, 
  PaginatedResponse,
  ApiResponse 
} from '@/types';

export class WalletService {
  /**
   * Get user's wallet balance
   */
  async getBalance(): Promise<number> {
    const response = await apiClient.get<{ balance: number }>('/wallet/balance');
    
    if (!response.success || response.data?.balance === undefined) {
      throw new Error(response.message || 'Failed to fetch balance');
    }

    return response.data.balance;
  }

  /**
   * Deposit funds to wallet
   */
  async deposit(amount: number, method?: string): Promise<Transaction> {
    const response = await apiClient.post<{ transaction: Transaction }>('/wallet/deposit', {
      amount,
      method
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to deposit funds');
    }

    return response.data.transaction;
  }

  /**
   * Withdraw funds from wallet
   */
  async withdraw(amount: number, method?: string, address?: string): Promise<Transaction> {
    const response = await apiClient.post<{ transaction: Transaction }>('/wallet/withdraw', {
      amount,
      method,
      address
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to withdraw funds');
    }

    return response.data.transaction;
  }

  /**
   * Get transaction history with filters and pagination
   */
  async getTransactions(params: {
    type?: TransactionType;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<PaginatedResponse<Transaction>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/wallet/transactions${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Transaction[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transactions');
    }

    return response as PaginatedResponse<Transaction>;
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(id: string): Promise<Transaction> {
    const response = await apiClient.get<{ transaction: Transaction }>(`/wallet/transactions/${id}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch transaction');
    }

    return response.data.transaction;
  }

  /**
   * Get wallet summary with statistics
   */
  async getWalletSummary(): Promise<{
    wallet: Wallet;
    statistics: WalletStatistics;
  }> {
    const response = await apiClient.get<{
      wallet: Wallet;
      statistics: WalletStatistics;
    }>('/wallet/summary');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch wallet summary');
    }

    return response.data;
  }

  /**
   * Get detailed wallet statistics
   */
  async getWalletStatistics(period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<WalletStatistics> {
    const response = await apiClient.get<WalletStatistics>(`/wallet/statistics?period=${period}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch wallet statistics');
    }

    return response.data;
  }

  /**
   * Get recent transactions
   */
  async getRecentTransactions(limit: number = 10): Promise<Transaction[]> {
    const response = await apiClient.get<{ transactions: Transaction[] }>(`/wallet/transactions/recent?limit=${limit}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch recent transactions');
    }

    return response.data.transactions;
  }

  /**
   * Get transactions by type
   */
  async getTransactionsByType(
    type: TransactionType,
    params: {
      page?: number;
      limit?: number;
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<PaginatedResponse<Transaction>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/wallet/transactions/by-type/${type}${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Transaction[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch transactions by type');
    }

    return response as PaginatedResponse<Transaction>;
  }

  /**
   * Get transactions summary by type and date range
   */
  async getTransactionsSummary(startDate: string, endDate: string): Promise<{
    [K in TransactionType]: {
      count: number;
      totalAmount: number;
      averageAmount: number;
    };
  }> {
    const response = await apiClient.get<any>(`/wallet/transactions/summary?startDate=${startDate}&endDate=${endDate}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch transactions summary');
    }

    return response.data;
  }

  /**
   * Transfer funds to another user
   */
  async transferFunds(recipientId: string, amount: number, description?: string): Promise<Transaction> {
    const response = await apiClient.post<{ transaction: Transaction }>('/wallet/transfer', {
      recipientId,
      amount,
      description
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to transfer funds');
    }

    return response.data.transaction;
  }

  /**
   * Get wallet limits and restrictions
   */
  async getWalletLimits(): Promise<{
    minDeposit: number;
    maxDeposit: number;
    minWithdrawal: number;
    maxWithdrawal: number;
    maxBalance: number;
    dailyDepositLimit: number;
    dailyWithdrawalLimit: number;
  }> {
    const response = await apiClient.get<any>('/wallet/limits');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch wallet limits');
    }

    return response.data;
  }

  /**
   * Verify if user can afford a specific amount
   */
  async verifyBalance(amount: number): Promise<{ canAfford: boolean; currentBalance: number }> {
    const response = await apiClient.post<{ canAfford: boolean; currentBalance: number }>('/wallet/verify-balance', {
      amount
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to verify balance');
    }

    return response.data;
  }

  /**
   * Get pending transactions
   */
  async getPendingTransactions(): Promise<Transaction[]> {
    const response = await apiClient.get<{ transactions: Transaction[] }>('/wallet/pending');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch pending transactions');
    }

    return response.data.transactions;
  }

  /**
   * Cancel a pending transaction
   */
  async cancelTransaction(transactionId: string): Promise<void> {
    const response = await apiClient.put(`/wallet/transactions/${transactionId}/cancel`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to cancel transaction');
    }
  }

  /**
   * Format currency amount for display
   */
  formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  /**
   * Format transaction amount with sign
   */
  formatTransactionAmount(transaction: Transaction): string {
    const sign = ['deposit', 'win', 'refund'].includes(transaction.type) ? '+' : '-';
    const amount = Math.abs(transaction.amount);
    return `${sign}${this.formatCurrency(amount)}`;
  }

  /**
   * Get transaction type display name
   */
  getTransactionTypeDisplay(type: TransactionType): string {
    const typeMap: Record<TransactionType, string> = {
      deposit: 'Deposit',
      withdrawal: 'Withdrawal',
      bet: 'Bet Placed',
      win: 'Bet Won',
      refund: 'Refund'
    };

    return typeMap[type] || type;
  }

  /**
   * Get transaction type color class
   */
  getTransactionTypeColor(type: TransactionType): string {
    const colorMap: Record<TransactionType, string> = {
      deposit: 'text-green-500',
      withdrawal: 'text-red-500',
      bet: 'text-blue-500',
      win: 'text-green-500',
      refund: 'text-yellow-500'
    };

    return colorMap[type] || 'text-gray-500';
  }

  /**
   * Get transaction icon
   */
  getTransactionIcon(type: TransactionType): string {
    const iconMap: Record<TransactionType, string> = {
      deposit: 'arrow-down-to-line',
      withdrawal: 'arrow-up-from-line',
      bet: 'dice-6',
      win: 'trophy',
      refund: 'undo'
    };

    return iconMap[type] || 'circle';
  }

  /**
   * Check if amount is valid for deposit
   */
  async isValidDepositAmount(amount: number): Promise<{ valid: boolean; error?: string }> {
    try {
      const limits = await this.getWalletLimits();
      
      if (amount < limits.minDeposit) {
        return {
          valid: false,
          error: `Minimum deposit amount is ${this.formatCurrency(limits.minDeposit)}`
        };
      }
      
      if (amount > limits.maxDeposit) {
        return {
          valid: false,
          error: `Maximum deposit amount is ${this.formatCurrency(limits.maxDeposit)}`
        };
      }

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Unable to validate deposit amount'
      };
    }
  }

  /**
   * Check if amount is valid for withdrawal
   */
  async isValidWithdrawalAmount(amount: number): Promise<{ valid: boolean; error?: string }> {
    try {
      const [limits, balanceCheck] = await Promise.all([
        this.getWalletLimits(),
        this.verifyBalance(amount)
      ]);
      
      if (amount < limits.minWithdrawal) {
        return {
          valid: false,
          error: `Minimum withdrawal amount is ${this.formatCurrency(limits.minWithdrawal)}`
        };
      }
      
      if (amount > limits.maxWithdrawal) {
        return {
          valid: false,
          error: `Maximum withdrawal amount is ${this.formatCurrency(limits.maxWithdrawal)}`
        };
      }

      if (!balanceCheck.canAfford) {
        return {
          valid: false,
          error: `Insufficient balance. Current balance: ${this.formatCurrency(balanceCheck.currentBalance)}`
        };
      }

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Unable to validate withdrawal amount'
      };
    }
  }

  /**
   * Calculate transaction fee (if applicable)
   */
  calculateTransactionFee(amount: number, type: TransactionType): number {
    // This would typically come from the server/configuration
    // For now, return 0 (no fees)
    return 0;
  }

  /**
   * Get available payment methods
   */
  async getPaymentMethods(type: 'deposit' | 'withdrawal'): Promise<Array<{
    id: string;
    name: string;
    minAmount: number;
    maxAmount: number;
    fee: number;
    processingTime: string;
    available: boolean;
  }>> {
    // This would typically come from the server
    // For now, return mock data
    const methods = {
      deposit: [
        {
          id: 'credit_card',
          name: 'Credit/Debit Card',
          minAmount: 10,
          maxAmount: 5000,
          fee: 0,
          processingTime: 'Instant',
          available: true
        },
        {
          id: 'bank_transfer',
          name: 'Bank Transfer',
          minAmount: 50,
          maxAmount: 10000,
          fee: 0,
          processingTime: '1-3 business days',
          available: true
        },
        {
          id: 'crypto',
          name: 'Cryptocurrency',
          minAmount: 20,
          maxAmount: 50000,
          fee: 0,
          processingTime: '10-60 minutes',
          available: true
        }
      ],
      withdrawal: [
        {
          id: 'bank_transfer',
          name: 'Bank Transfer',
          minAmount: 50,
          maxAmount: 10000,
          fee: 0,
          processingTime: '1-3 business days',
          available: true
        },
        {
          id: 'crypto',
          name: 'Cryptocurrency',
          minAmount: 20,
          maxAmount: 50000,
          fee: 0,
          processingTime: '10-60 minutes',
          available: true
        }
      ]
    };

    return methods[type];
  }
}

// Create and export a singleton instance
export const walletService = new WalletService();

// Export the class for testing
export default WalletService;