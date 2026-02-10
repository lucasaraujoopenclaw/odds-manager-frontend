// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  wallet?: {
    balance: number;
    totalTransactions: number;
  };
}

// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

// Wallet Types
export type TransactionType = 'deposit' | 'withdrawal' | 'bet' | 'win' | 'refund';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  reference?: string;
  createdAt: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  transactions: Transaction[];
  createdAt: string;
  updatedAt: string;
}

export interface WalletStatistics {
  totalDeposits: number;
  totalWithdrawals: number;
  totalBetAmount: number;
  totalWinnings: number;
  netProfit: number;
  transactionCount: number;
  averageTransactionAmount: number;
  biggestWin: number;
  biggestLoss: number;
}

// Bet Types
export type BetStatus = 'pending' | 'won' | 'lost' | 'cancelled' | 'refunded';

export interface Bet {
  id: string;
  userId: string;
  oddId: string | Odd;
  stake: number;
  odds: number;
  potentialWin: number;
  status: BetStatus;
  placedAt: string;
  settledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BetStatistics {
  totalBets: number;
  totalStaked: number;
  totalWon: number;
  wonBets: number;
  lostBets: number;
  pendingBets: number;
  cancelledBets: number;
  refundedBets: number;
  winRate: number;
  netProfit: number;
  averageStake: number;
  averageOdds: number;
  biggestWin: number;
  biggestLoss: number;
}

export interface PlaceBetRequest {
  oddId: string;
  stake: number;
}

// Odds Types
export type OddStatus = 'active' | 'suspended' | 'settled' | 'cancelled';

export interface Odd {
  id: string;
  externalId: string;
  sport: string;
  league: string;
  event: string;
  market: string;
  selection: string;
  odds: number;
  status: OddStatus;
  eventStartTime: string;
  updatedAt: string;
  createdAt: string;
}

export interface OddsFilter {
  sport?: string;
  league?: string;
  market?: string;
  status?: OddStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface SportStatistic {
  sport: string;
  count: number;
}

export interface LeagueStatistic {
  league: string;
  sport: string;
  count: number;
}

export interface MarketStatistic {
  market: string;
  count: number;
}

// WebSocket Types
export interface SocketEvent {
  type: string;
  data: any;
  timestamp: string;
}

export interface OddsUpdateEvent extends SocketEvent {
  type: 'odds_update';
  data: Odd[];
}

export interface BetUpdateEvent extends SocketEvent {
  type: 'bet_update';
  data: Bet;
}

export interface WalletUpdateEvent extends SocketEvent {
  type: 'wallet_update';
  data: {
    userId: string;
    balance: number;
    transaction: Transaction;
  };
}

// UI Types
export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  actions?: Array<{
    label: string;
    action: () => void;
  }>;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FilterState {
  sport: string;
  league: string;
  market: string;
  search: string;
}

// Component Props Types
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: boolean;
  border?: boolean;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: {
    min?: number;
    max?: number;
    pattern?: RegExp;
    message?: string;
  };
}

export interface FormData {
  [key: string]: string | number | boolean;
}

// Betting Configuration
export interface BetLimits {
  minStake: number;
  maxStake: number;
  minOdds: number;
  maxOdds: number;
}

export interface WalletLimits {
  minDeposit: number;
  maxDeposit: number;
  minWithdrawal: number;
  maxWithdrawal: number;
  maxBalance: number;
}

// App Configuration
export interface AppConfig {
  apiUrl: string;
  wsUrl: string;
  appName: string;
  version: string;
  features: {
    enableDebug: boolean;
    enableMockData: boolean;
    enableNotifications: boolean;
  };
}

// Context Types
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export interface WalletContextType {
  wallet: Wallet | null;
  balance: number;
  isLoading: boolean;
  error: string | null;
  deposit: (amount: number) => Promise<void>;
  withdraw: (amount: number) => Promise<void>;
  refreshBalance: () => Promise<void>;
  getTransactions: (params?: any) => Promise<Transaction[]>;
  getStatistics: () => Promise<WalletStatistics>;
}

export interface OddsContextType {
  odds: Odd[];
  isLoading: boolean;
  error: string | null;
  filters: FilterState;
  pagination: PaginationState;
  subscribedSports: string[];
  subscribedLeagues: string[];
  subscribedMarkets: string[];
  setFilters: (filters: Partial<FilterState>) => void;
  loadOdds: (params?: OddsFilter) => Promise<void>;
  subscribeToOdds: (params: { sports?: string[]; leagues?: string[]; markets?: string[] }) => void;
  unsubscribeFromOdds: (params: { sports?: string[]; leagues?: string[]; markets?: string[] }) => void;
  getOddById: (id: string) => Promise<Odd | null>;
  searchOdds: (query: string) => Promise<Odd[]>;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Error Types
export interface ErrorWithCode extends Error {
  code?: string;
  statusCode?: number;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: ValidationError[];
}