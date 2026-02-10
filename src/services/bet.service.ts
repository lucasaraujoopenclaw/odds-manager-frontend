import { apiClient } from './api';
import type { 
  Bet, 
  BetStatus, 
  BetStatistics, 
  PlaceBetRequest, 
  PaginatedResponse,
  ApiResponse,
  Odd
} from '@/types';

export class BetService {
  /**
   * Place a new bet
   */
  async placeBet(request: PlaceBetRequest): Promise<Bet> {
    const response = await apiClient.post<{ bet: Bet }>('/bets/place', request);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to place bet');
    }

    return response.data.bet;
  }

  /**
   * Get user's bets with filters and pagination
   */
  async getUserBets(params: {
    status?: BetStatus;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<PaginatedResponse<Bet>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/bets${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Bet[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bets');
    }

    return response as PaginatedResponse<Bet>;
  }

  /**
   * Get bet by ID
   */
  async getBetById(id: string): Promise<Bet> {
    const response = await apiClient.get<{ bet: Bet }>(`/bets/${id}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch bet');
    }

    return response.data.bet;
  }

  /**
   * Cancel a bet (if still pending)
   */
  async cancelBet(id: string, reason?: string): Promise<Bet> {
    const response = await apiClient.put<{ bet: Bet }>(`/bets/${id}/cancel`, { reason });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to cancel bet');
    }

    return response.data.bet;
  }

  /**
   * Get user's betting statistics
   */
  async getBetStatistics(): Promise<BetStatistics> {
    const response = await apiClient.get<{ statistics: BetStatistics }>('/bets/statistics');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch bet statistics');
    }

    return response.data.statistics;
  }

  /**
   * Get user's recent bets
   */
  async getRecentBets(limit: number = 10): Promise<Bet[]> {
    const response = await apiClient.get<{ bets: Bet[] }>(`/bets/recent?limit=${limit}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch recent bets');
    }

    return response.data.bets;
  }

  /**
   * Get bets by date range
   */
  async getBetsByDateRange(
    startDate: string,
    endDate: string,
    params: {
      status?: BetStatus;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<PaginatedResponse<Bet>> {
    const queryParams = {
      ...params,
      startDate,
      endDate
    };
    const queryString = apiClient.buildQueryString(queryParams);
    const url = `/bets/date-range?${queryString}`;
    
    const response = await apiClient.get<Bet[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bets by date range');
    }

    return response as PaginatedResponse<Bet>;
  }

  /**
   * Get bets by status
   */
  async getBetsByStatus(
    status: BetStatus,
    params: {
      page?: number;
      limit?: number;
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<PaginatedResponse<Bet>> {
    const queryParams = { ...params, status };
    const queryString = apiClient.buildQueryString(queryParams);
    const url = `/bets/status/${status}?${queryString}`;
    
    const response = await apiClient.get<Bet[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bets by status');
    }

    return response as PaginatedResponse<Bet>;
  }

  /**
   * Get pending bets
   */
  async getPendingBets(params: { page?: number; limit?: number } = {}): Promise<PaginatedResponse<Bet>> {
    return this.getBetsByStatus('pending', params);
  }

  /**
   * Get won bets
   */
  async getWonBets(params: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<PaginatedResponse<Bet>> {
    return this.getBetsByStatus('won', params);
  }

  /**
   * Get lost bets
   */
  async getLostBets(params: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<PaginatedResponse<Bet>> {
    return this.getBetsByStatus('lost', params);
  }

  /**
   * Validate bet placement
   */
  async validateBet(oddId: string, stake: number): Promise<{
    valid: boolean;
    error?: string;
    odd?: Odd;
  }> {
    try {
      // This would typically be a server endpoint
      // For now, we'll do basic client-side validation
      
      if (stake <= 0) {
        return {
          valid: false,
          error: 'Stake must be greater than 0'
        };
      }

      if (stake < 0.01) {
        return {
          valid: false,
          error: 'Minimum stake is $0.01'
        };
      }

      if (stake > 10000) {
        return {
          valid: false,
          error: 'Maximum stake is $10,000'
        };
      }

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Unable to validate bet'
      };
    }
  }

  /**
   * Calculate potential winnings
   */
  calculatePotentialWin(stake: number, odds: number): number {
    return parseFloat((stake * odds).toFixed(2));
  }

  /**
   * Calculate profit (winnings - stake)
   */
  calculateProfit(stake: number, odds: number): number {
    return parseFloat((stake * (odds - 1)).toFixed(2));
  }

  /**
   * Get bet status display name
   */
  getBetStatusDisplay(status: BetStatus): string {
    const statusMap: Record<BetStatus, string> = {
      pending: 'Pending',
      won: 'Won',
      lost: 'Lost',
      cancelled: 'Cancelled',
      refunded: 'Refunded'
    };

    return statusMap[status] || status;
  }

  /**
   * Get bet status color class
   */
  getBetStatusColor(status: BetStatus): string {
    const colorMap: Record<BetStatus, string> = {
      pending: 'text-yellow-500',
      won: 'text-green-500',
      lost: 'text-red-500',
      cancelled: 'text-gray-500',
      refunded: 'text-blue-500'
    };

    return colorMap[status] || 'text-gray-500';
  }

  /**
   * Get bet status background color class
   */
  getBetStatusBgColor(status: BetStatus): string {
    const bgColorMap: Record<BetStatus, string> = {
      pending: 'bg-yellow-500/10 border-yellow-500/20',
      won: 'bg-green-500/10 border-green-500/20',
      lost: 'bg-red-500/10 border-red-500/20',
      cancelled: 'bg-gray-500/10 border-gray-500/20',
      refunded: 'bg-blue-500/10 border-blue-500/20'
    };

    return bgColorMap[status] || 'bg-gray-500/10 border-gray-500/20';
  }

  /**
   * Check if bet can be cancelled
   */
  canCancelBet(bet: Bet): boolean {
    return bet.status === 'pending';
  }

  /**
   * Check if bet is settled
   */
  isBetSettled(bet: Bet): boolean {
    return ['won', 'lost', 'cancelled', 'refunded'].includes(bet.status);
  }

  /**
   * Format bet outcome
   */
  formatBetOutcome(bet: Bet): string {
    switch (bet.status) {
      case 'won':
        return `Won $${bet.potentialWin.toFixed(2)}`;
      case 'lost':
        return `Lost $${bet.stake.toFixed(2)}`;
      case 'cancelled':
        return 'Bet Cancelled';
      case 'refunded':
        return `Refunded $${bet.stake.toFixed(2)}`;
      case 'pending':
        return `Potential Win: $${bet.potentialWin.toFixed(2)}`;
      default:
        return 'Unknown';
    }
  }

  /**
   * Get time since bet was placed
   */
  getTimeSincePlaced(bet: Bet): string {
    const placedDate = new Date(bet.placedAt);
    const now = new Date();
    const diffMs = now.getTime() - placedDate.getTime();

    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  }

  /**
   * Group bets by date
   */
  groupBetsByDate(bets: Bet[]): Record<string, Bet[]> {
    const grouped: Record<string, Bet[]> = {};

    bets.forEach(bet => {
      const date = new Date(bet.placedAt).toISOString().split('T')[0];
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(bet);
    });

    return grouped;
  }

  /**
   * Calculate win rate from bets
   */
  calculateWinRate(bets: Bet[]): number {
    const settledBets = bets.filter(bet => ['won', 'lost'].includes(bet.status));
    if (settledBets.length === 0) return 0;

    const wonBets = settledBets.filter(bet => bet.status === 'won');
    return parseFloat(((wonBets.length / settledBets.length) * 100).toFixed(1));
  }

  /**
   * Calculate total profit from bets
   */
  calculateTotalProfit(bets: Bet[]): number {
    return bets.reduce((total, bet) => {
      switch (bet.status) {
        case 'won':
          return total + (bet.potentialWin - bet.stake);
        case 'lost':
          return total - bet.stake;
        case 'refunded':
          return total; // No profit/loss on refunded bets
        default:
          return total;
      }
    }, 0);
  }

  /**
   * Get bet risk level based on odds
   */
  getBetRiskLevel(odds: number): 'low' | 'medium' | 'high' {
    if (odds <= 1.5) {
      return 'low';
    } else if (odds <= 3.0) {
      return 'medium';
    } else {
      return 'high';
    }
  }

  /**
   * Get risk level color
   */
  getRiskLevelColor(riskLevel: 'low' | 'medium' | 'high'): string {
    const colorMap = {
      low: 'text-green-500',
      medium: 'text-yellow-500',
      high: 'text-red-500'
    };

    return colorMap[riskLevel];
  }

  /**
   * Format odds for display
   */
  formatOdds(odds: number): string {
    return odds.toFixed(2);
  }

  /**
   * Format currency amount
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  /**
   * Export bets to CSV
   */
  exportBetsToCSV(bets: Bet[]): string {
    const headers = [
      'Date',
      'Sport',
      'Event',
      'Market',
      'Selection',
      'Odds',
      'Stake',
      'Potential Win',
      'Status',
      'Outcome'
    ];

    const rows = bets.map(bet => {
      const odd = bet.oddId as Odd;
      return [
        new Date(bet.placedAt).toLocaleDateString(),
        odd?.sport || '',
        odd?.event || '',
        odd?.market || '',
        odd?.selection || '',
        bet.odds.toFixed(2),
        bet.stake.toFixed(2),
        bet.potentialWin.toFixed(2),
        this.getBetStatusDisplay(bet.status),
        this.formatBetOutcome(bet)
      ];
    });

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }

  /**
   * Download bets as CSV file
   */
  downloadBetsCSV(bets: Bet[], filename: string = 'my-bets.csv'): void {
    const csv = this.exportBetsToCSV(bets);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.URL.revokeObjectURL(url);
  }
}

// Create and export a singleton instance
export const betService = new BetService();

// Export the class for testing
export default BetService;