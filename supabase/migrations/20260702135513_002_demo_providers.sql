/*
# Add Demo Providers

## Overview
This migration:
1. Makes user_id in providers table nullable (for demo/legacy providers)
2. Inserts sample service providers for testing

## Security
- Demo providers are marked with a special flag
- RLS policies work the same way

## Notes
- In production, all providers should have valid user_id
- This is for development/demo purposes only
*/

-- Make user_id nullable to allow demo providers without auth users
ALTER TABLE providers ALTER COLUMN user_id DROP NOT NULL;

-- Insert demo providers
INSERT INTO providers (
  id, user_id, category_id, business_name, description, 
  experience_years, price, city, coverage_radius_km, availability_status,
  languages, phone, whatsapp, email, documents_verified, is_verified, 
  is_active, trust_score, total_jobs, rating
)
VALUES
  -- AC Repair Providers
  (
    '10000000-0000-0000-0000-000000000001',
    NULL,
    'c097a7f4-9b3c-4b73-8906-46f4c0914d91',
    'Rajesh Kumar AC Services',
    'Professional AC repair and maintenance with 8 years of experience. Specializes in split and window AC units.',
    8, 500, 'Bhubaneswar', 10, 'Available Today',
    ARRAY['English', 'Hindi', 'Odia'],
    '+91 98765 43210', '+91 98765 43210', 'rajesh@servora.demo',
    2, true, true, 82, 38, 4.7
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    NULL,
    'c097a7f4-9b3c-4b73-8906-46f4c0914d91',
    'Suresh M Technician',
    'AC technician with 5 years experience. Quick service and affordable rates.',
    5, 650, 'Bhubaneswar', 8, 'Available Tomorrow',
    ARRAY['Hindi', 'Odia'],
    '+91 98765 43211', '+91 98765 43211', 'suresh@servora.demo',
    1, false, true, 68, 12, 4.2
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    NULL,
    'c097a7f4-9b3c-4b73-8906-46f4c0914d91',
    'A.P. Cool Zone',
    'Premium AC service provider with 12 years experience. High-quality service guaranteed.',
    12, 850, 'Bhubaneswar', 15, 'Available Today',
    ARRAY['English', 'Hindi'],
    '+91 98765 43212', '+91 98765 43212', 'apcoolzone@servora.demo',
    3, true, true, 91, 102, 4.9
  ),
  -- Electrician Providers
  (
    '10000000-0000-0000-0000-000000000004',
    NULL,
    'a4d474d7-9dfb-45ea-91d0-c4fe81a5baef',
    'Quick Fix Electrical',
    'Licensed electrician for all residential and commercial electrical work.',
    6, 350, 'Bhubaneswar', 12, 'Available Today',
    ARRAY['English', 'Hindi'],
    '+91 98765 43213', '+91 98765 43213', 'quickfix@servora.demo',
    2, true, true, 78, 45, 4.5
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    NULL,
    'a4d474d7-9dfb-45ea-91d0-c4fe81a5baef',
    'Safe Spark Electricians',
    'Certified electricians specializing in home wiring and appliance installation.',
    4, 300, 'Bhubaneswar', 8, 'Available Today',
    ARRAY['Hindi', 'Odia'],
    '+91 98765 43214', '+91 98765 43214', 'safespark@servora.demo',
    1, false, true, 65, 22, 4.1
  ),
  -- Plumbing Providers
  (
    '10000000-0000-0000-0000-000000000006',
    NULL,
    '61baf2b6-0573-4056-badd-fe578f69c55b',
    'Rath Plumbing Services',
    'Expert plumber for leaks, pipe fitting, and bathroom installations.',
    7, 400, 'Bhubaneswar', 10, 'Available Today',
    ARRAY['English', 'Hindi', 'Odia'],
    '+91 98765 43215', '+91 98765 43215', 'rathplumbing@servora.demo',
    2, true, true, 75, 33, 4.4
  ),
  (
    '10000000-0000-0000-0000-000000000007',
    NULL,
    '61baf2b6-0573-4056-badd-fe578f69c55b',
    'Aqua Fix Plumbers',
    'Quick and reliable plumbing services at fair prices.',
    3, 350, 'Bhubaneswar', 6, 'Available Tomorrow',
    ARRAY['Hindi'],
    '+91 98765 43216', '+91 98765 43216', 'aquafix@servora.demo',
    1, false, true, 60, 15, 4.0
  ),
  -- Cleaning Providers
  (
    '10000000-0000-0000-0000-000000000008',
    NULL,
    '4e9b21c9-df95-49c7-919b-b61fd39fd2c3',
    'Sparkle Home Cleaning',
    'Professional home cleaning with eco-friendly products.',
    5, 700, 'Bhubaneswar', 15, 'Available Today',
    ARRAY['English', 'Hindi'],
    '+91 98765 43217', '+91 98765 43217', 'sparkle@servora.demo',
    2, true, true, 80, 55, 4.6
  ),
  (
    '10000000-0000-0000-0000-000000000009',
    NULL,
    '4e9b21c9-df95-49c7-919b-b61fd39fd2c3',
    'Clean Space Services',
    'Deep cleaning and regular maintenance for homes and offices.',
    2, 600, 'Bhubaneswar', 10, 'Available Today',
    ARRAY['Hindi', 'Odia'],
    '+91 98765 43218', '+91 98765 43218', 'cleanspace@servora.demo',
    1, false, true, 55, 18, 4.2
  ),
  -- Salon Providers
  (
    '10000000-0000-0000-0000-000000000010',
    NULL,
    '1fd48f30-adb5-4ef5-8ab2-90af9ba803dd',
    'Glam Studio at Home',
    'Professional beautician offering hair, skin, and bridal services at your doorstep.',
    6, 600, 'Bhubaneswar', 12, 'Available Today',
    ARRAY['English', 'Hindi'],
    '+91 98765 43219', '+91 98765 43219', 'glamstudio@servora.demo',
    2, true, true, 85, 67, 4.8
  ),
  (
    '10000000-0000-0000-0000-000000000011',
    NULL,
    '1fd48f30-adb5-4ef5-8ab2-90af9ba803dd',
    'Style N Smile',
    'Budget-friendly salon services for men and women at home.',
    3, 450, 'Bhubaneswar', 8, 'Available Tomorrow',
    ARRAY['Hindi'],
    '+91 98765 43220', '+91 98765 43220', 'stylensmile@servora.demo',
    1, false, true, 62, 25, 4.3
  ),
  -- Appliance Repair Providers
  (
    '10000000-0000-0000-0000-000000000012',
    NULL,
    '63d6ed77-0564-49a5-ae92-a96672a3750e',
    'Multi Appliance Care',
    'Expert repair for washing machines, refrigerators, microwaves, and more.',
    8, 500, 'Bhubaneswar', 10, 'Available Today',
    ARRAY['English', 'Hindi', 'Odia'],
    '+91 98765 43221', '+91 98765 43221', 'multicare@servora.demo',
    2, true, true, 79, 40, 4.5
  ),
  (
    '10000000-0000-0000-0000-000000000013',
    NULL,
    '63d6ed77-0564-49a5-ae92-a96672a3750e',
    'Quick Appliance Repair',
    'Fast and affordable appliance repair services.',
    4, 450, 'Bhubaneswar', 6, 'Available Today',
    ARRAY['Hindi'],
    '+91 98765 43222', '+91 98765 43222', 'quickappliance@servora.demo',
    1, false, true, 58, 14, 4.1
  )
ON CONFLICT (id) DO UPDATE SET
  business_name = EXCLUDED.business_name,
  description = EXCLUDED.description,
  experience_years = EXCLUDED.experience_years,
  price = EXCLUDED.price,
  trust_score = EXCLUDED.trust_score,
  total_jobs = EXCLUDED.total_jobs,
  rating = EXCLUDED.rating,
  is_active = EXCLUDED.is_active;