export interface User {
  id: number;
  telegram_id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  balance: number;
  referrer_id?: number;
  referral_code: string;
  last_click_date?: string;
  is_banned: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pet {
  id: number;
  name: string;
  description?: string;
  base_price: number;
  click_boost: number;
  referral_level1_boost: number;
  referral_level2_boost: number;
  task_boost: number;
  image_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface UserPet extends Pet {
  level: number;
  purchased_at: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  task_type: 'subscribe_channel' | 'subscribe_chat' | 'subscribe_bot';
  target_url: string;
  reward: number;
  is_active: boolean;
  order_index: number;
  created_at: string;
}

export interface Lottery {
  id: number;
  title: string;
  description?: string;
  ticket_price: number;
  total_tickets: number;
  bot_commission_percent: number;
  status: 'active' | 'completed' | 'cancelled';
  winner_selection: 'automatic' | 'manual';
  start_date: string;
  end_date?: string;
  created_at: string;
}

export interface LotteryTicket {
  id: number;
  lottery_id: number;
  user_id: number;
  ticket_number: number;
  purchased_at: string;
}

export interface Promocode {
  id: number;
  code: string;
  reward: number;
  usage_limit?: number;
  used_count: number;
  is_active: boolean;
  created_at: string;
  expires_at?: string;
}

export interface RequiredChannel {
  id: number;
  channel_username: string;
  channel_name?: string;
  is_private: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Withdrawal {
  id: number;
  user_id: number;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  requested_at: string;
  processed_at?: string;
}

export interface CaseReward {
  type: string;
  amount: number;
  weight: number;
}

export interface Case {
  id: number;
  name: string;
  description?: string;
  required_referrals: number;
  rewards: CaseReward[];
  is_active: boolean;
  created_at: string;
}

export interface BroadcastMessage {
  id: number;
  title: string;
  content: string;
  buttons?: InlineButton[][];
  is_active: boolean;
  created_at: string;
}

export interface InlineButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface WeeklyRating {
  telegram_id: number;
  username?: string;
  first_name?: string;
  referrals_count: number;
}

export interface UserStats {
  user: User;
  referrals_level1: number;
  referrals_level2: number;
  pets: UserPet[];
  total_boosts: {
    click_boost: number;
    referral_level1_boost: number;
    referral_level2_boost: number;
    task_boost: number;
  };
}

export interface AdminStats {
  total_users: number;
  active_users_today: number;
  active_users_week: number;
  total_balance: number;
  total_referrals: number;
  total_tasks_completed: number;
  total_withdrawals_pending: number;
  total_withdrawals_approved: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Bot callback data types
export type CallbackData = 
  | 'main_menu'
  | 'profile'
  | 'click'
  | 'tasks'
  | 'get_stars'
  | 'cases'
  | 'pets'
  | 'ratings'
  | 'lotteries'
  | 'promocode'
  | 'withdraw'
  | `task_${number}`
  | `task_claim_${number}`
  | `pet_buy_${number}`
  | `pet_upgrade_${number}`
  | `lottery_buy_${number}`
  | `withdraw_${number}`;
