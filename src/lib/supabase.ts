import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type UserRole = 'customer' | 'provider' | 'admin';
export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface UserProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string | null;
  fair_price_min: number;
  fair_price_max: number;
  market_avg_price: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Provider {
  id: string;
  user_id: string;
  category_id: string;
  business_name: string;
  description: string | null;
  experience_years: number;
  price: number;
  city: string;
  coverage_radius_km: number;
  availability_status: string;
  languages: string[];
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  documents_verified: number;
  is_verified: boolean;
  is_active: boolean;
  trust_score: number;
  total_jobs: number;
  rating: number;
  created_at: string;
  updated_at: string;
  category?: Category;
  user?: UserProfile;
}

export interface Booking {
  id: string;
  customer_id: string;
  provider_id: string;
  category_id: string;
  status: BookingStatus;
  scheduled_date: string | null;
  scheduled_time: string | null;
  address: string | null;
  notes: string | null;
  final_price: number | null;
  created_at: string;
  updated_at: string;
  provider?: Provider;
  category?: Category;
  customer?: UserProfile;
}

export interface Review {
  id: string;
  booking_id: string;
  customer_id: string;
  provider_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  customer?: UserProfile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface SavedProvider {
  id: string;
  user_id: string;
  provider_id: string;
  created_at: string;
  provider?: Provider;
}
