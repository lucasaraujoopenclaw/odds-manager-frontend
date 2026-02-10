import { apiClient } from './api';
import type { 
  Odd, 
  OddsFilter, 
  PaginatedResponse, 
  SportStatistic, 
  LeagueStatistic, 
  MarketStatistic,
  ApiResponse 
} from '@/types';

export class OddsService {
  /**
   * Get odds with filters and pagination
   */
  async getOdds(params: OddsFilter = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch odds');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get odds by ID
   */
  async getOddById(id: string): Promise<Odd> {
    const response = await apiClient.get<{ odd: Odd }>(`/odds/${id}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch odd');
    }

    return response.data.odd;
  }

  /**
   * Get odds by sport
   */
  async getOddsBySport(sport: string, params: Omit<OddsFilter, 'sport') = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/sport/${encodeURIComponent(sport)}${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch odds by sport');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get odds by league
   */
  async getOddsByLeague(league: string, params: Omit<OddsFilter, 'league') = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/league/${encodeURIComponent(league)}${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch odds by league');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get odds by market
   */
  async getOddsByMarket(market: string, params: Omit<OddsFilter, 'market') = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/market/${encodeURIComponent(market)}${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch odds by market');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Search odds
   */
  async searchOdds(query: string, params: Omit<OddsFilter, 'search'> = {}): Promise<PaginatedResponse<Odd>> {
    const searchParams = { ...params, q: query };
    const queryString = apiClient.buildQueryString(searchParams);
    const url = `/odds/search?${queryString}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to search odds');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get popular/trending odds
   */
  async getPopularOdds(params: { sport?: string; limit?: number } = {}): Promise<Odd[]> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/popular${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<{ odds: Odd[] }>(url);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch popular odds');
    }

    return response.data.odds;
  }

  /**
   * Get live/in-play odds
   */
  async getLiveOdds(params: OddsFilter = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/live${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch live odds');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get upcoming odds (events starting soon)
   */
  async getUpcomingOdds(params: OddsFilter & { hours?: number } = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/upcoming${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch upcoming odds');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get all odds for a specific event
   */
  async getOddsByEvent(eventName: string): Promise<Odd[]> {
    const response = await apiClient.get<{ odds: Odd[] }>(`/odds/event/${encodeURIComponent(eventName)}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch odds by event');
    }

    return response.data.odds;
  }

  /**
   * Get sports statistics (available sports with counts)
   */
  async getSportsStatistics(): Promise<SportStatistic[]> {
    const response = await apiClient.get<{ sports: SportStatistic[] }>('/odds/stats/sports');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch sports statistics');
    }

    return response.data.sports;
  }

  /**
   * Get league statistics (available leagues by sport)
   */
  async getLeagueStatistics(sport?: string): Promise<LeagueStatistic[]> {
    const params = sport ? { sport } : {};
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/stats/leagues${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<{ leagues: LeagueStatistic[] }>(url);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch league statistics');
    }

    return response.data.leagues;
  }

  /**
   * Get market statistics (available markets with counts)
   */
  async getMarketStatistics(params: { sport?: string; league?: string } = {}): Promise<MarketStatistic[]> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/stats/markets${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<{ markets: MarketStatistic[] }>(url);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch market statistics');
    }

    return response.data.markets;
  }

  /**
   * Add odd to user favorites
   */
  async addToFavorites(oddId: string): Promise<void> {
    const response = await apiClient.post('/odds/favorites', { oddId });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to add to favorites');
    }
  }

  /**
   * Remove odd from user favorites
   */
  async removeFromFavorites(oddId: string): Promise<void> {
    const response = await apiClient.delete(`/odds/favorites/${oddId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to remove from favorites');
    }
  }

  /**
   * Get user's favorite odds
   */
  async getFavorites(params: { page?: number; limit?: number } = {}): Promise<PaginatedResponse<Odd>> {
    const queryString = apiClient.buildQueryString(params);
    const url = `/odds/favorites${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiClient.get<Odd[]>(url);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch favorite odds');
    }

    return response as PaginatedResponse<Odd>;
  }

  /**
   * Get odds statistics overview (admin)
   */
  async getOddsOverview(): Promise<any> {
    const response = await apiClient.get('/odds/stats/overview');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch odds overview');
    }

    return response.data;
  }

  /**
   * Manually sync odds from external API (admin)
   */
  async syncOdds(): Promise<{ synced: number; errors: string[] }> {
    const response = await apiClient.post<{ synced: number; errors: string[] }>('/odds/sync');
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to sync odds');
    }

    return response.data;
  }

  /**
   * Update odds status (admin)
   */
  async updateOddsStatus(oddId: string, status: string): Promise<Odd> {
    const response = await apiClient.put<{ odd: Odd }>(`/odds/${oddId}/status`, { status });
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update odds status');
    }

    return response.data.odd;
  }

  /**
   * Delete odds (admin)
   */
  async deleteOdds(oddId: string): Promise<void> {
    const response = await apiClient.delete(`/odds/${oddId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete odds');
    }
  }

  /**
   * Format odds for display
   */
  formatOdds(odds: number, format: 'decimal' | 'american' | 'fractional' = 'decimal'): string {
    switch (format) {
      case 'decimal':
        return odds.toFixed(2);
      
      case 'american':
        if (odds >= 2) {
          return `+${Math.round((odds - 1) * 100)}`;
        } else {
          return `-${Math.round(100 / (odds - 1))}`;
        }
      
      case 'fractional':
        const numerator = Math.round((odds - 1) * 100);
        return `${numerator}/100`;
      
      default:
        return odds.toFixed(2);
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
   * Check if event is live/in-play
   */
  isLive(odd: Odd): boolean {
    const eventTime = new Date(odd.eventStartTime);
    const now = new Date();
    return eventTime <= now && odd.status === 'active';
  }

  /**
   * Check if event is starting soon
   */
  isStartingSoon(odd: Odd, hoursThreshold: number = 2): boolean {
    const eventTime = new Date(odd.eventStartTime);
    const threshold = new Date(Date.now() + (hoursThreshold * 60 * 60 * 1000));
    return eventTime <= threshold && eventTime > new Date();
  }

  /**
   * Get time until event starts
   */
  getTimeUntilStart(odd: Odd): string {
    const eventTime = new Date(odd.eventStartTime);
    const now = new Date();
    const diffMs = eventTime.getTime() - now.getTime();

    if (diffMs <= 0) {
      return 'Live';
    }

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days}d ${hours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }
}

// Create and export a singleton instance
export const oddsService = new OddsService();

// Export the class for testing
export default OddsService;