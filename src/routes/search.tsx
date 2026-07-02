import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { ArrowLeft, Search, MapPin, Star, ShieldCheck, X, Loader as Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getProviders } from '@/lib/api';
import { type Provider } from '@/lib/supabase';
import { MobileFrame } from '@/components/servora/MobileFrame';
import { MobileScreen } from '@/components/servora/MobileScreen';
import { BottomNav } from '@/components/servora/BottomNav';

export const Route = createFileRoute('/search')({
  head: () => ({
    meta: [
      { title: 'Search — Servora' },
      { name: 'description', content: 'Search for service providers' },
    ],
  }),
  component: SearchScreen,
  validateSearch: (search: Record<string, unknown>) => ({
    q: (search.q as string) || '',
  }),
});

function SearchScreen() {
  const navigate = useNavigate();
  const searchParams = useSearch({ from: '/search' });
  const [query, setQuery] = useState(searchParams.q || '');
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (searchParams.q) {
      handleSearch(searchParams.q);
    }
  }, [searchParams.q]);

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setHasSearched(true);
    try {
      const results = await getProviders({ search: q.trim() });
      setProviders(results);
    } catch (error) {
      console.error('Error searching providers:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: '/search', search: { q: query.trim() } });
    handleSearch();
  };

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
              <h1 className="text-[17px] font-semibold">Search</h1>
            </div>
          </header>
        }
        footer={<BottomNav active="search" />}
      >
        <div className="px-5 pt-5 animate-fade-up">
          <form onSubmit={handleSubmit}>
            <div className="card-soft flex items-center gap-2 px-4 py-3.5 focus-within:ring-2 focus-within:ring-primary/30">
              <Search size={18} className="text-muted-foreground" />
              <input
                className="bg-transparent outline-none text-[15px] flex-1 placeholder:text-muted-foreground"
                placeholder="Search for AC repair, plumbing..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setProviders([]);
                    setHasSearched(false);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="px-5 mt-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : hasSearched && providers.length === 0 ? (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-[15px] font-semibold text-foreground">No results found</p>
              <p className="text-[13px] text-muted-foreground mt-1">
                Try different keywords or browse categories
              </p>
            </div>
          ) : hasSearched && providers.length > 0 ? (
            <>
              <p className="text-[14px] text-muted-foreground mb-3">
                {providers.length} provider{providers.length !== 1 ? 's' : ''} found
              </p>
              <div className="space-y-3 pb-6">
                {providers.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-[15px] font-semibold text-foreground">Search for services</p>
              <p className="text-[13px] text-muted-foreground mt-1">
                Find trusted providers near you
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {['AC Repair', 'Electrician', 'Plumber', 'Cleaning'].map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setQuery(term);
                      navigate({ to: '/search', search: { q: term } });
                      handleSearch(term);
                    }}
                    className="px-3 py-1.5 rounded-full bg-secondary text-[13px] font-medium hover:bg-secondary/80"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </MobileScreen>
    </MobileFrame>
  );
}

function ProviderCard({ provider }: { provider: Provider }) {
  const navigate = useNavigate();

  return (
    <div className="card-soft p-4">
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
          <p className="text-[12px] text-muted-foreground">{provider.category?.name}</p>
          <div className="flex items-center gap-3 mt-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin size={12} />{provider.coverage_radius_km} km</span>
            <span className="inline-flex items-center gap-1"><Star size={12} className="fill-warning text-warning" />{provider.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-xl font-bold text-foreground">Rs {provider.price}</div>
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => navigate({
            to: '/providers/$category/$providerId',
            params: { category: provider.category?.slug || 'other', providerId: provider.id }
          })}
          className="flex-1 inline-flex items-center justify-center rounded-[12px] py-2 text-sm font-medium press min-h-[44px] border border-primary text-primary hover:bg-secondary"
        >
          View Profile
        </button>
        <button
          onClick={() => navigate({
            to: '/book/$providerId',
            params: { providerId: provider.id }
          })}
          className="flex-1 inline-flex items-center justify-center rounded-[12px] py-2 text-sm font-medium press min-h-[44px] bg-primary text-primary-foreground shadow-soft"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
