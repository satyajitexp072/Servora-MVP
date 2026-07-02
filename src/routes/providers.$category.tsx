import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, MapPin, X, ListFilter as Filter, Loader as Loader2, Star, ShieldCheck, Briefcase, Import as SortAsc } from 'lucide-react';
import { toast } from 'sonner';
import { getProviders, getCategoryBySlug } from '@/lib/api';
import { type Category, type Provider } from '@/lib/supabase';
import { MobileFrame } from '@/components/servora/MobileFrame';
import { MobileScreen } from '@/components/servora/MobileScreen';
import { BottomNav } from '@/components/servora/BottomNav';
import { PriceBadge } from '@/components/servora/PriceBadge';

export const Route = createFileRoute('/providers/$category')({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — Servora` },
      { name: 'description', content: 'Compare local providers by fair price, trust and experience.' },
    ],
  }),
  component: ListingScreen,
});

type SortOption = 'trust' | 'price_low' | 'price_high' | 'rating';

function ListingScreen() {
  const { category } = Route.useParams();
  const navigate = useNavigate();
  const [cat, setCat] = useState<Category | null>(null);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSort, setSelectedSort] = useState<SortOption>('trust');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    verified: false,
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
  });
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [categoryData, providersData] = await Promise.all([
          getCategoryBySlug(category),
          getProviders({ categorySlug: category }),
        ]);

        setCat(categoryData);
        setProviders(providersData);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load providers');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [category]);

  const sortedProviders = useMemo(() => {
    let result = [...providers];

    if (filters.verified) {
      result = result.filter(p => p.is_verified);
    }
    if (filters.minPrice !== undefined) {
      result = result.filter(p => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filters.maxPrice!);
    }

    switch (selectedSort) {
      case 'trust':
        result.sort((a, b) => b.trust_score - a.trust_score);
        break;
      case 'price_low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [providers, selectedSort, filters]);

  if (loading) {
    return (
      <div className="h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!cat) {
    return (
      <MobileFrame>
        <MobileScreen>
          <div className="p-8 text-center">
            <p className="text-muted-foreground">Category not found.</p>
            <Link to="/home" className="text-primary mt-4 inline-block">Back home</Link>
          </div>
        </MobileScreen>
      </MobileFrame>
    );
  }

  return (
    <MobileFrame>
      <MobileScreen
        header={
          <header className="bg-card px-4 pt-12 pb-4 border-b border-border animate-fade-down">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate({ to: '/home' })}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
                aria-label="Back"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1">
                <h1 className="text-[17px] font-semibold text-foreground">{cat.name}</h1>
                <div className="text-[12px] text-muted-foreground inline-flex items-center gap-1">
                  <MapPin size={12} /> Bhubaneswar
                </div>
              </div>
              <button
                onClick={() => setShowFilters(true)}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
              >
                <Filter size={18} />
              </button>
            </div>
          </header>
        }
        footer={<BottomNav active="search" />}
      >
        <div className="px-5 pt-5 animate-fade-up">
          <div className="rounded-[16px] p-5 bg-success-bg">
            <div className="text-[12px] font-semibold uppercase tracking-wide text-success/80">
              Fair Price in Your Area
            </div>
            <div className="mt-1 text-[28px] font-bold text-success">
              Rs {cat.fair_price_min} – {cat.fair_price_max}
            </div>
            <p className="text-[13px] text-success/90 mt-1">
              Based on local provider pricing data.
            </p>
            <button
              onClick={() => setInfoModalOpen(true)}
              className="mt-3 text-[13px] font-semibold text-success underline underline-offset-2"
            >
              How is this calculated?
            </button>
          </div>
        </div>

        <div className="mt-5 px-5">
          <div className="flex items-center justify-between">
            <span className="text-[14px] text-muted-foreground">{sortedProviders.length} providers found</span>
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value as SortOption)}
              className="text-[13px] font-medium text-foreground bg-transparent border border-border rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="trust">Trust Score</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        </div>

        <div className="px-5 mt-4 flex flex-col gap-3 pb-6">
          {sortedProviders.length === 0 ? (
            <EmptyState />
          ) : (
            sortedProviders.map((p, i) => (
              <ProviderCard
                key={p.id}
                provider={p}
                category={cat}
                delay={80 + i * 80}
              />
            ))
          )}
        </div>
      </MobileScreen>

      {showFilters && (
        <FilterModal
          filters={filters}
          setFilters={setFilters}
          onClose={() => setShowFilters(false)}
          category={cat}
        />
      )}

      {infoModalOpen && (
        <Modal onClose={() => setInfoModalOpen(false)} title="How We Calculate Fair Prices">
          <p className="text-[14px] text-muted-foreground leading-relaxed">
            Servora analyzes local service prices using statistical methods such as average, median, and price range to
            estimate a fair market price. No AI recommendations are used.
          </p>
        </Modal>
      )}
    </MobileFrame>
  );
}

function ProviderCard({
  provider,
  category,
  delay,
}: {
  provider: Provider;
  category: Category;
  delay: number;
}) {
  const navigate = useNavigate();

  const getPriceTier = (price: number, cat: Category): 'fair' | 'high' | 'expensive' => {
    if (price <= cat.fair_price_max) return 'fair';
    if (price <= cat.fair_price_max * 1.25) return 'high';
    return 'expensive';
  };

  const priceTier = getPriceTier(provider.price, category);

  const handleViewProfile = () => {
    navigate({
      to: '/providers/$category/$providerId',
      params: { category: category.slug, providerId: provider.id }
    });
  };

  return (
    <div
      className="card-soft p-4 press hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex gap-3">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${
            provider.is_verified ? 'bg-teal-deep text-white' : 'bg-warning-bg text-warning'
          }`}
        >
          {provider.business_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-semibold text-foreground truncate">{provider.business_name}</h3>
            {provider.is_verified && <ShieldCheck size={16} className="text-success shrink-0" />}
          </div>
          <div className="flex items-center gap-3 mt-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Briefcase size={12} />{provider.experience_years} yrs</span>
            <span className="inline-flex items-center gap-1"><MapPin size={12} />{provider.coverage_radius_km} km</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div>
          <PriceBadge tier={priceTier} />
          <div className="text-xl font-bold text-foreground mt-1">Rs {provider.price}</div>
        </div>
        <div className="text-right">
          <div className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
            <Star size={14} className="fill-warning text-warning" />
            {provider.rating.toFixed(1)}
          </div>
          <div className="text-[11px] text-muted-foreground">{provider.total_jobs} Jobs</div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={handleViewProfile}
          className="flex-1 inline-flex items-center justify-center rounded-[12px] py-2.5 text-sm font-medium press min-h-[44px] border border-primary text-primary hover:bg-secondary"
        >
          View Profile
        </button>
        <Link
          to="/book/$providerId"
          params={{ providerId: provider.id }}
          className="flex-1 inline-flex items-center justify-center rounded-[12px] py-2.5 text-sm font-medium press min-h-[44px] bg-primary text-primary-foreground shadow-soft"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto rounded-full bg-secondary flex items-center justify-center">
        <MapPin className="text-muted-foreground" />
      </div>
      <p className="mt-3 text-[15px] font-semibold text-foreground">No providers found nearby.</p>
      <p className="text-[13px] text-muted-foreground">Try adjusting your filters.</p>
    </div>
  );
}

function FilterModal({
  filters,
  setFilters,
  onClose,
  category,
}: {
  filters: typeof filters;
  setFilters: typeof setFilters;
  onClose: () => void;
  category: Category;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 animate-scale-in" onClick={onClose}>
      <div
        className="bg-card w-full sm:max-w-sm rounded-t-[20px] sm:rounded-[20px] p-5 m-0 sm:m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-[17px] font-bold text-foreground">Filters</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center press">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-medium">Price Range</label>
            <div className="flex gap-2 mt-2">
              <input
                type="number"
                placeholder={`Min Rs ${category.fair_price_min}`}
                value={filters.minPrice || ''}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="flex-1 h-10 px-3 rounded-[12px] border border-input bg-background text-[14px]"
              />
              <input
                type="number"
                placeholder={`Max Rs ${category.fair_price_max * 1.5}`}
                value={filters.maxPrice || ''}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="flex-1 h-10 px-3 rounded-[12px] border border-input bg-background text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Verification</label>
            <label className="flex items-center gap-2 mt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.verified}
                onChange={(e) => setFilters({ ...filters, verified: e.target.checked })}
                className="w-4 h-4 rounded border-border"
              />
              <span className="text-[14px]">Verified providers only</span>
            </label>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={() => {
              setFilters({ verified: false, minPrice: undefined, maxPrice: undefined });
            }}
            className="flex-1 rounded-[12px] border border-border py-3 font-medium press min-h-[48px]"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-[12px] bg-primary text-primary-foreground py-3 font-medium press min-h-[48px]"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 animate-scale-in" onClick={onClose}>
      <div
        className="bg-card w-full sm:max-w-sm rounded-t-[20px] sm:rounded-[20px] p-5 m-0 sm:m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-[17px] font-bold text-foreground">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center press">
            <X size={18} />
          </button>
        </div>
        <div className="mt-3">{children}</div>
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-[12px] bg-primary text-primary-foreground py-3 font-medium press min-h-[48px]"
        >
          Got It
        </button>
      </div>
    </div>
  );
}
