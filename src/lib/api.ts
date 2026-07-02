import { supabase, type Category, type Provider, type Review } from './supabase';

// Categories API
export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');

  if (error) throw error;
  return data || [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// Providers API
export async function getProviders(options?: {
  categoryId?: string;
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  verified?: boolean;
  limit?: number;
}): Promise<Provider[]> {
  let query = supabase
    .from('providers')
    .select(`
      *,
      category:categories(*)
    `)
    .eq('is_active', true);

  // Filter by category slug (look up category first)
  if (options?.categorySlug) {
    const cat = await getCategoryBySlug(options.categorySlug);
    if (cat) {
      query = query.eq('category_id', cat.id);
    }
  } else if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }
  if (options?.search) {
    query = query.or(`business_name.ilike.%${options.search}%,description.ilike.%${options.search}%`);
  }
  if (options?.minPrice !== undefined) {
    query = query.gte('price', options.minPrice);
  }
  if (options?.maxPrice !== undefined) {
    query = query.lte('price', options.maxPrice);
  }
  if (options?.minRating !== undefined) {
    query = query.gte('rating', options.minRating);
  }
  if (options?.verified !== undefined) {
    query = query.eq('is_verified', options.verified);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query.order('trust_score', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getProviderById(id: string): Promise<Provider | null> {
  const { data, error } = await supabase
    .from('providers')
    .select(`
      *,
      category:categories(*)
    `)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// Reviews API
export async function getProviderReviews(providerId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      customer:user_profiles(full_name)
    `)
    .eq('provider_id', providerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
