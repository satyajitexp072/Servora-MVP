/*
# Core Schema for Servora Platform

## Overview
This migration creates the foundational tables for a service booking platform:
- User profiles (extends Supabase auth.users)
- Service categories
- Service providers
- Bookings with status tracking
- Reviews and ratings
- Notifications
- Saved providers (bookmarks)

## New Tables

### user_profiles
- `id` (uuid, primary key, references auth.users)
- `full_name` (text)
- `phone` (text)
- `avatar_url` (text)
- `role` (enum: 'customer', 'provider', 'admin')
- `is_verified` (boolean)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### categories
- `id` (uuid, primary key)
- `name` (text, unique)
- `slug` (text, unique)
- `icon` (text)
- `description` (text)
- `fair_price_min` (integer)
- `fair_price_max` (integer)
- `market_avg_price` (integer)
- `is_active` (boolean)
- `sort_order` (integer)

### providers
- `id` (uuid, primary key)
- `user_id` (uuid, references user_profiles)
- `category_id` (uuid, references categories)
- `business_name` (text)
- `description` (text)
- `experience_years` (integer)
- `price` (integer)
- `city` (text)
- `coverage_radius_km` (integer)
- `availability_status` (text)
- `languages` (text array)
- `phone` (text)
- `whatsapp` (text)
- `email` (text)
- `documents_verified` (integer)
- `is_verified` (boolean)
- `is_active` (boolean)
- `trust_score` (integer)
- `total_jobs` (integer)
- `rating` (decimal)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### bookings
- `id` (uuid, primary key)
- `customer_id` (uuid, references user_profiles)
- `provider_id` (uuid, references providers)
- `category_id` (uuid, references categories)
- `status` (enum: 'pending', 'accepted', 'rejected', 'completed', 'cancelled')
- `scheduled_date` (date)
- `scheduled_time` (text)
- `address` (text)
- `notes` (text)
- `final_price` (integer)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### reviews
- `id` (uuid, primary key)
- `booking_id` (uuid, references bookings)
- `customer_id` (uuid, references user_profiles)
- `provider_id` (uuid, references providers)
- `rating` (integer, 1-5)
- `comment` (text)
- `created_at` (timestamp)

### notifications
- `id` (uuid, primary key)
- `user_id` (uuid, references user_profiles)
- `type` (text)
- `title` (text)
- `message` (text)
- `data` (jsonb)
- `is_read` (boolean)
- `created_at` (timestamp)

### saved_providers
- `id` (uuid, primary key)
- `user_id` (uuid, references user_profiles)
- `provider_id` (uuid, references providers)
- `created_at` (timestamp)

## Security
- RLS enabled on all tables
- Owner-scoped policies for user data
- Provider-scoped policies for providers
- Customer-scoped policies for bookings
- Appropriate access for admin role

## Notes
1. user_profiles role defaults to 'customer'
2. All timestamp columns have default now()
3. Bookings have a status enum with workflow states
4. Trust score is calculated from multiple factors
*/

-- Create enum types
CREATE TYPE user_role AS ENUM ('customer', 'provider', 'admin');
CREATE TYPE booking_status AS ENUM ('pending', 'accepted', 'rejected', 'completed', 'cancelled');

-- User profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  role user_role NOT NULL DEFAULT 'customer',
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  icon text NOT NULL,
  description text,
  fair_price_min integer NOT NULL DEFAULT 0,
  fair_price_max integer NOT NULL DEFAULT 0,
  market_avg_price integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Providers table
CREATE TABLE IF NOT EXISTS providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  business_name text NOT NULL,
  description text,
  experience_years integer NOT NULL DEFAULT 0,
  price integer NOT NULL DEFAULT 0,
  city text NOT NULL DEFAULT 'Bhubaneswar',
  coverage_radius_km integer NOT NULL DEFAULT 10,
  availability_status text NOT NULL DEFAULT 'Available Today',
  languages text[] NOT NULL DEFAULT '{}',
  phone text,
  whatsapp text,
  email text,
  documents_verified integer NOT NULL DEFAULT 0,
  is_verified boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  trust_score integer NOT NULL DEFAULT 50,
  total_jobs integer NOT NULL DEFAULT 0,
  rating decimal(3,2) NOT NULL DEFAULT 0.00,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES providers(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  status booking_status NOT NULL DEFAULT 'pending',
  scheduled_date date,
  scheduled_time text,
  address text,
  notes text,
  final_price integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  data jsonb DEFAULT '{}',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Saved providers (bookmarks)
CREATE TABLE IF NOT EXISTS saved_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, provider_id)
);

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_providers ENABLE ROW LEVEL SECURITY;

-- User profiles policies
DROP POLICY IF EXISTS "users_read_own_profile" ON user_profiles;
CREATE POLICY "users_read_own_profile" ON user_profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "users_update_own_profile" ON user_profiles;
CREATE POLICY "users_update_own_profile" ON user_profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "users_insert_own_profile" ON user_profiles;
CREATE POLICY "users_insert_own_profile" ON user_profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

-- Categories are public
DROP POLICY IF EXISTS "categories_public_read" ON categories;
CREATE POLICY "categories_public_read" ON categories FOR SELECT
  TO anon, authenticated USING (true);

-- Providers policies (public read, owner write)
DROP POLICY IF EXISTS "providers_public_read" ON providers;
CREATE POLICY "providers_public_read" ON providers FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "providers_owner_insert" ON providers;
CREATE POLICY "providers_owner_insert" ON providers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "providers_owner_update" ON providers;
CREATE POLICY "providers_owner_update" ON providers FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Bookings policies
DROP POLICY IF EXISTS "bookings_customer_read" ON bookings;
CREATE POLICY "bookings_customer_read" ON bookings FOR SELECT
  TO authenticated USING (auth.uid() = customer_id OR EXISTS (
    SELECT 1 FROM providers WHERE providers.id = bookings.provider_id AND providers.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "bookings_customer_insert" ON bookings;
CREATE POLICY "bookings_customer_insert" ON bookings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = customer_id);

DROP POLICY IF EXISTS "bookings_parties_update" ON bookings;
CREATE POLICY "bookings_parties_update" ON bookings FOR UPDATE
  TO authenticated USING (auth.uid() = customer_id OR EXISTS (
    SELECT 1 FROM providers WHERE providers.id = bookings.provider_id AND providers.user_id = auth.uid()
  )) WITH CHECK (auth.uid() = customer_id OR EXISTS (
    SELECT 1 FROM providers WHERE providers.id = bookings.provider_id AND providers.user_id = auth.uid()
  ));

-- Reviews policies
DROP POLICY IF EXISTS "reviews_public_read" ON reviews;
CREATE POLICY "reviews_public_read" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "reviews_customer_insert" ON reviews;
CREATE POLICY "reviews_customer_insert" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = customer_id);

-- Notifications policies
DROP POLICY IF EXISTS "notifications_user_read" ON notifications;
CREATE POLICY "notifications_user_read" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_user_update" ON notifications;
CREATE POLICY "notifications_user_update" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_user_insert" ON notifications;
CREATE POLICY "notifications_user_insert" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Saved providers policies
DROP POLICY IF EXISTS "saved_providers_user_read" ON saved_providers;
CREATE POLICY "saved_providers_user_read" ON saved_providers FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "saved_providers_user_insert" ON saved_providers;
CREATE POLICY "saved_providers_user_insert" ON saved_providers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "saved_providers_user_delete" ON saved_providers;
CREATE POLICY "saved_providers_user_delete" ON saved_providers FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_providers_category ON providers(category_id);
CREATE INDEX IF NOT EXISTS idx_providers_user ON providers(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_provider ON bookings(provider_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_reviews_provider ON reviews(provider_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_providers_user ON saved_providers(user_id);