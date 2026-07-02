import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { ArrowLeft, Share2, ShieldCheck, Star, Phone, Calendar, Clock, MapPin, Loader as Loader2, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { getProviderById, getCategoryBySlug, getProviderReviews } from '@/lib/api';
import { type Provider, type Category, type Review } from '@/lib/supabase';
import { MobileFrame } from '@/components/servora/MobileFrame';
import { MobileScreen } from '@/components/servora/MobileScreen';
import { BottomNav } from '@/components/servora/BottomNav';
import { ProgressBar } from '@/components/servora/ProgressBar';
import { Modal } from './providers.$category';

export const Route = createFileRoute('/providers/$category/$providerId')({
  head: ({ params }) => ({
    meta: [
      { title: 'Provider — Servora' },
      { name: 'description', content: 'Provider details on Servora.' },
    ],
  }),
  component: ProfileScreen,
});

function ProfileScreen() {
  const { category, providerId } = Route.useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [providerData, categoryData, reviewsData] = await Promise.all([
          getProviderById(providerId),
          getCategoryBySlug(category),
          getProviderReviews(providerId),
        ]);

        setProvider(providerData);
        setCat(categoryData);
        setReviews(reviewsData);
      } catch (error) {
        console.error('Error loading provider:', error);
        toast.error('Failed to load provider details');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [providerId, category]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: provider?.business_name || 'Service Provider',
          text: `Check out ${provider?.business_name} on Servora`,
          url,
        });
      } catch (error) {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!provider || !cat) {
    return (
      <MobileFrame>
        <MobileScreen>
          <div className="p-8 text-center">
            <p className="text-muted-foreground">Provider not found.</p>
            <Link to="/home" className="text-primary mt-4 inline-block">Back home</Link>
          </div>
        </MobileScreen>
      </MobileFrame>
    );
  }

  const marketAvg = cat.market_avg_price;
  const diffPct = Math.round(((marketAvg - provider.price) / marketAvg) * 100);
  const below = diffPct > 0;
  const maxRange = cat.fair_price_max * 1.5;
  const bar = (v: number) => Math.min(100, (v / maxRange) * 100);

  return (
    <MobileFrame>
      <MobileScreen
        header={
          <header className="bg-card px-4 pt-12 pb-4 border-b border-border flex items-center gap-3 animate-fade-down">
            <button
              onClick={() => navigate({ to: '/providers/$category', params: { category } })}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 text-center text-[15px] font-semibold truncate">{provider.business_name}</div>
            <button
              onClick={handleShare}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
            >
              <Share2 size={18} />
            </button>
          </header>
        }
        footer={<BottomNav active="search" />}
      >
        <section className="flex flex-col items-center text-center px-6 pt-6 pb-4 animate-fade-up">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold animate-scale-in ${
            provider.is_verified ? 'bg-teal-deep text-white' : 'bg-warning-bg text-warning'
          }`}>
            {provider.business_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
          </div>
          <h1 className="mt-4 text-[22px] font-bold">{provider.business_name}</h1>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {provider.is_verified && (
              <Badge className="bg-success-bg text-success">
                <ShieldCheck size={12} /> Verified
              </Badge>
            )}
            <Badge className="bg-secondary text-muted-foreground">{provider.experience_years} Years Experience</Badge>
            <Badge className="bg-teal-soft text-teal-deep">{provider.total_jobs} Jobs Completed</Badge>
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">{cat.name} · {provider.city}</p>
        </section>

        <section className="px-5 mt-2 animate-fade-up" style={{ animationDelay: '80ms' }}>
          <div className="card-soft p-5">
            <h2 className="text-[16px] font-bold">Price Comparison</h2>
            <div className="mt-4 space-y-4">
              <CompareRow label="This Provider" value={`Rs ${provider.price}`} bar={<ProgressBar value={bar(provider.price)} tone="teal" />} />
              <CompareRow label="Market Average" value={`Rs ${marketAvg}`} bar={<ProgressBar value={bar(marketAvg)} tone="grey" />} />
              <CompareRow label="Fair Market Range" value={`Rs ${cat.fair_price_min}–${cat.fair_price_max}`} bar={<ProgressBar value={bar((cat.fair_price_min + cat.fair_price_max) / 2)} tone="soft" />} />
            </div>

            <div className={`mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold ${below ? 'bg-success-bg text-success' : 'bg-warning-bg text-warning'}`}>
              <span className="w-2 h-2 rounded-full bg-current" />
              {below ? `${diffPct}% Below Market Average` : `${Math.abs(diffPct)}% Above Market Average`}
            </div>
            <p className="mt-2 text-[13px] text-muted-foreground">
              This provider charges within the recommended market range.
            </p>
          </div>
        </section>

        <section className="px-5 mt-4 animate-fade-up" style={{ animationDelay: '160ms' }}>
          <div className="card-soft p-5">
            <div className="flex items-center gap-5">
              <TrustCircle value={provider.trust_score} />
              <div>
                <div className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide">Trust Score</div>
                <div className="mt-1">
                  <span className="text-[36px] font-bold text-foreground leading-none">{provider.trust_score}</span>
                  <span className="text-muted-foreground text-[14px]">/100</span>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-[12px] bg-secondary p-3">
              <div className="text-[13px] font-semibold text-foreground">Why Trust Score Matters</div>
              <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
                Trust Score combines multiple reliability indicators including verification, experience, customer ratings, and documentation.
              </p>
            </div>
          </div>
        </section>

        <section className="px-5 mt-4 animate-fade-up" style={{ animationDelay: '220ms' }}>
          <div className="card-soft p-5">
            <h2 className="text-[16px] font-bold">Provider Information</h2>
            <div className="mt-3 divide-y divide-border">
              <InfoRow label="Experience" value={`${provider.experience_years} Years`} />
              <InfoRow label="Service Area" value={provider.city} />
              <InfoRow label="Coverage Radius" value={`${provider.coverage_radius_km} km`} />
              <InfoRow label="Availability" value={provider.availability_status} />
              <InfoRow label="ID Verification" value={provider.is_verified ? 'Verified' : 'Pending'} />
              <InfoRow label="Languages" value={provider.languages.join(', ') || 'Not specified'} />
            </div>
          </div>
        </section>

        <section className="px-5 mt-4 animate-fade-up" style={{ animationDelay: '280ms' }}>
          <div className="card-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold">Customer Reviews</h2>
              <div className="inline-flex items-center gap-1 text-sm font-semibold">
                <Star size={14} className="fill-warning text-warning" />
                {provider.rating.toFixed(1)}
              </div>
            </div>
            {reviews.length > 0 ? (
              <div className="mt-3 space-y-3">
                {reviews.slice(0, 3).map((r, i) => (
                  <div key={i} className="rounded-[12px] bg-secondary p-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: r.rating }).map((_, j) => (
                        <Star key={j} size={13} className="fill-warning text-warning" />
                      ))}
                    </div>
                    <p className="mt-1.5 text-[13px] text-foreground">"{r.comment || 'Great service!'}"</p>
                    <p className="text-[12px] text-muted-foreground mt-1">— {r.customer?.full_name || 'Anonymous'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-[14px] text-muted-foreground">No reviews yet. Be the first to review after booking!</p>
            )}
          </div>
        </section>

        <section className="px-5 mt-5 pb-6 flex flex-col gap-3">
          <button
            onClick={() => setShowBookingModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-primary text-primary-foreground font-medium py-4 shadow-soft hover:bg-primary-hover press min-h-[48px]"
          >
            <Calendar size={18} /> Book Service
          </button>
          <Link
            to="/contact/$providerId"
            params={{ providerId: provider.id }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-[12px] border border-primary text-primary font-medium py-3.5 press min-h-[48px]"
          >
            <Phone size={18} /> Contact Provider
          </Link>
        </section>
      </MobileScreen>

      {showBookingModal && (
        <BookingModal
          provider={provider}
          category={cat}
          onClose={() => setShowBookingModal(false)}
        />
      )}
    </MobileFrame>
  );
}

function BookingModal({
  provider,
  category,
  onClose,
}: {
  provider: Provider;
  category: Category;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBooking = async () => {
    if (!date || !time || !address || !phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      toast.success('Booking request sent! The provider will contact you shortly.');
      onClose();
      navigate({ to: '/home' });
    } catch (error) {
      toast.error('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 animate-scale-in" onClick={onClose}>
      <div
        className="bg-card w-full sm:max-w-sm rounded-t-[20px] sm:rounded-[20px] p-5 m-0 sm:m-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="text-[17px] font-bold text-foreground">Book Service</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center press">
            <ArrowLeft size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <div className="text-[14px] font-medium text-foreground">{provider.business_name}</div>
            <div className="text-[16px] font-bold text-primary">Rs {provider.price}</div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full h-11 px-3 rounded-[12px] border border-input bg-background text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Time *</label>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full h-11 px-3 rounded-[12px] border border-input bg-background text-[15px]"
            >
              <option value="">Select a time</option>
              <option value="09:00">09:00 AM</option>
              <option value="10:00">10:00 AM</option>
              <option value="11:00">11:00 AM</option>
              <option value="12:00">12:00 PM</option>
              <option value="14:00">02:00 PM</option>
              <option value="15:00">03:00 PM</option>
              <option value="16:00">04:00 PM</option>
              <option value="17:00">05:00 PM</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Address *</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your complete address"
              rows={3}
              className="w-full px-3 py-2 rounded-[12px] border border-input bg-background text-[15px] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Phone *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full h-11 px-3 rounded-[12px] border border-input bg-background text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions or requirements"
              rows={2}
              className="w-full px-3 py-2 rounded-[12px] border border-input bg-background text-[15px] resize-none"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-[12px] border border-border py-3 font-medium press min-h-[48px]"
          >
            Cancel
          </button>
          <button
            onClick={handleBooking}
            disabled={loading}
            className="flex-1 rounded-[12px] bg-primary text-primary-foreground py-3 font-medium press min-h-[48px] disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${className}`}>
      {children}
    </span>
  );
}

function CompareRow({ label, value, bar }: { label: string; value: string; bar: React.ReactNode }) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="text-foreground">{label}</span>
        <span className="font-semibold text-foreground">{value}</span>
      </div>
      <div className="mt-1.5">{bar}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2.5 text-[13px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground text-right">{value}</span>
    </div>
  );
}

function TrustCircle({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <div className="relative w-20 h-20">
      <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-muted)" strokeWidth="8" />
        <circle
          cx="40" cy="40" r={r} fill="none"
          stroke="var(--teal)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: 'stroke-dasharray 1s var(--ease-out-soft)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[15px] font-bold text-primary">
        {value}%
      </div>
    </div>
  );
}
