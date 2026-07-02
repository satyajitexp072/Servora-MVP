import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { ChevronDown, MapPin, Search, ShieldCheck, Loader as Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getCategories } from "@/lib/api";
import { type Category } from "@/lib/supabase";
import { MobileFrame } from "@/components/servora/MobileFrame";
import { MobileScreen } from "@/components/servora/MobileScreen";
import { BottomNav } from "@/components/servora/BottomNav";
import { CategoryIcon } from "@/components/servora/CategoryIcon";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Find Trusted Local Services — Servora" },
      { name: "description", content: "Browse verified local services and know the fair price before you hire." },
    ],
  }),
  component: HomeScreen,
});

const iconMap: Record<string, 'snowflake' | 'zap' | 'droplets' | 'sparkles' | 'scissors' | 'wrench'> = {
  snowflake: 'snowflake',
  zap: 'zap',
  droplets: 'droplets',
  sparkles: 'sparkles',
  scissors: 'scissors',
  wrench: 'wrench',
};

function HomeScreen() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const cats = await getCategories();
        setCategories(cats);
      } catch (error) {
        console.error('Error loading categories:', error);
        toast.error('Failed to load categories');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const query = searchQuery.toLowerCase();
    return categories.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.description?.toLowerCase().includes(query)
    );
  }, [categories, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({ to: '/search', search: { q: searchQuery.trim() } });
    }
  };

  return (
    <MobileFrame>
      <MobileScreen
        header={
          <>
            <header className="bg-teal-deep text-white px-5 pt-12 pb-14 rounded-b-[28px] animate-fade-down">
              <div className="flex items-center justify-between mb-4">
                <button className="inline-flex items-center gap-1.5 text-[13px] text-teal-soft press">
                  <MapPin size={14} />
                  <span>Bhubaneswar, Odisha</span>
                  <ChevronDown size={14} />
                </button>
              </div>
              <h1 className="text-[24px] font-bold leading-tight">
                Find Trusted Local Services
              </h1>
              <p className="mt-1 text-[14px]" style={{ color: "var(--teal-soft)" }}>
                Know the fair price before you hire.
              </p>
            </header>
            <div className="px-5 -mt-7 pb-2 animate-fade-up">
              <form onSubmit={handleSearch}>
                <div className="card-soft flex items-center gap-2 px-4 py-3.5 focus-within:ring-2 focus-within:ring-primary/30">
                  <Search size={18} className="text-muted-foreground" />
                  <input
                    className="bg-transparent outline-none text-[15px] flex-1 placeholder:text-muted-foreground"
                    placeholder="Search for a service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>
            </div>
          </>
        }
        footer={<BottomNav active="home" />}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <section className="px-5 pt-4">
              <h2 className="text-[18px] font-bold text-foreground">Browse Categories</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {filteredCategories.map((c, i) => (
                  <Link
                    key={c.id}
                    to="/providers/$category"
                    params={{ category: c.slug }}
                    className="card-soft p-4 flex flex-col items-center justify-center gap-2 press hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all animate-fade-up min-h-[96px]"
                    style={{ animationDelay: `${80 + i * 60}ms` }}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-secondary text-primary flex items-center justify-center">
                      <CategoryIcon name={iconMap[c.icon] || 'wrench'} />
                    </div>
                    <span className="text-[13px] font-semibold text-foreground text-center">{c.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      Rs {c.fair_price_min}-{c.fair_price_max}
                    </span>
                  </Link>
                ))}
                {filteredCategories.length === 0 && (
                  <div className="col-span-2 text-center py-8">
                    <p className="text-muted-foreground">No categories found</p>
                  </div>
                )}
              </div>
            </section>

            <section className="px-5 mt-6 pb-6 animate-fade-up" style={{ animationDelay: "500ms" }}>
              <div className="rounded-[16px] p-4 flex gap-3 items-start bg-success-bg">
                <div className="w-9 h-9 rounded-full bg-white/60 flex items-center justify-center shrink-0">
                  <ShieldCheck size={18} className="text-success" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-success">Why Servora?</h3>
                  <p className="text-[13px] text-success/90 mt-0.5 leading-relaxed">
                    Compare market prices before hiring and choose verified professionals with confidence.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </MobileScreen>
    </MobileFrame>
  );
}
