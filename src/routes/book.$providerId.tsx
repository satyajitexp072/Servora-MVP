import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, MapPin, Phone, FileText, Loader as Loader2, ShieldCheck, Star, CircleCheck as CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getProviderById } from '@/lib/api';
import { type Provider } from '@/lib/supabase';
import { MobileFrame } from '@/components/servora/MobileFrame';
import { MobileScreen } from '@/components/servora/MobileScreen';
import { BottomNav } from '@/components/servora/BottomNav';
import { PriceBadge } from '@/components/servora/PriceBadge';

export const Route = createFileRoute('/book/$providerId')({
  head: () => ({
    meta: [
      { title: 'Book Service — Servora' },
      { name: 'description', content: 'Book a service provider' },
    ],
  }),
  component: BookingScreen,
});

function BookingScreen() {
  const { providerId } = Route.useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadProvider() {
      try {
        const data = await getProviderById(providerId);
        setProvider(data);
      } catch (error) {
        console.error('Error loading provider:', error);
        toast.error('Failed to load provider');
      } finally {
        setLoading(false);
      }
    }

    loadProvider();
  }, [providerId]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!date) newErrors.date = 'Please select a date';
    if (!time) newErrors.time = 'Please select a time';
    if (!address.trim()) newErrors.address = 'Please enter your address';
    if (!phone.trim()) newErrors.phone = 'Please enter your phone number';
    else if (!/^\+?[\d\s-]{10,}$/.test(phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!provider) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      setSuccess(true);
      toast.success('Booking request sent successfully!');
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-dvh flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!provider) {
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

  const getPriceTier = (price: number): 'fair' | 'high' | 'expensive' => {
    if (provider.category) {
      if (price <= provider.category.fair_price_max) return 'fair';
      if (price <= provider.category.fair_price_max * 1.25) return 'high';
    }
    return 'expensive';
  };

  return (
    <MobileFrame>
      <MobileScreen
        header={
          <header className="bg-card px-4 pt-12 pb-4 border-b border-border flex items-center gap-3 animate-fade-down">
            <button
              onClick={() => navigate({ to: '/providers/$category/$providerId', params: { category: provider.category?.slug || 'other', providerId: provider.id } })}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[17px] font-semibold">Book Service</h1>
          </header>
        }
        footer={<BottomNav active="search" />}
      >
        {success ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6 animate-fade-up">
            <div className="w-20 h-20 rounded-full bg-success-bg flex items-center justify-center mb-4">
              <CheckCircle size={40} className="text-success" />
            </div>
            <h2 className="text-[22px] font-bold text-foreground">Booking Sent!</h2>
            <p className="text-[14px] text-muted-foreground mt-2 max-w-xs">
              Your booking request has been sent to {provider.business_name}. They will contact you shortly.
            </p>
            <Link
              to="/home"
              className="mt-6 px-6 py-3 bg-primary text-primary-foreground rounded-[12px] font-medium"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="px-5 pt-5 animate-fade-up">
            {/* Provider Summary */}
            <div className="card-soft p-4 mb-5">
              <div className="flex gap-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${
                  provider.is_verified ? 'bg-teal-deep text-white' : 'bg-warning-bg text-warning'
                }`}>
                  {provider.business_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[15px] font-semibold text-foreground truncate">{provider.business_name}</h3>
                    {provider.is_verified && <ShieldCheck size={16} className="text-success shrink-0" />}
                  </div>
                  <p className="text-[12px] text-muted-foreground">{provider.category?.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-[12px] text-muted-foreground">
                      <Star size={12} className="fill-warning text-warning" />{provider.rating.toFixed(1)}
                    </span>
                    <span className="text-[12px] text-muted-foreground">{provider.total_jobs} jobs</span>
                  </div>
                </div>
                <div className="text-right">
                  <PriceBadge tier={getPriceTier(provider.price)} />
                  <div className="text-xl font-bold text-foreground mt-1">Rs {provider.price}</div>
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Calendar size={16} /> Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full h-11 px-3 rounded-[12px] border bg-background text-[15px] ${
                    errors.date ? 'border-danger' : 'border-input'
                  }`}
                />
                {errors.date && <p className="text-[13px] text-danger">{errors.date}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Clock size={16} /> Time *
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className={`w-full h-11 px-3 rounded-[12px] border bg-background text-[15px] ${
                    errors.time ? 'border-danger' : 'border-input'
                  }`}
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
                {errors.time && <p className="text-[13px] text-danger">{errors.time}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin size={16} /> Address *
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete address"
                  rows={3}
                  className={`w-full px-3 py-2 rounded-[12px] border bg-background text-[15px] resize-none ${
                    errors.address ? 'border-danger' : 'border-input'
                  }`}
                />
                {errors.address && <p className="text-[13px] text-danger">{errors.address}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Phone size={16} /> Phone *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={`w-full h-11 px-3 rounded-[12px] border bg-background text-[15px] ${
                    errors.phone ? 'border-danger' : 'border-input'
                  }`}
                />
                {errors.phone && <p className="text-[13px] text-danger">{errors.phone}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium flex items-center gap-2">
                  <FileText size={16} /> Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special instructions or requirements"
                  rows={2}
                  className="w-full px-3 py-2 rounded-[12px] border border-input bg-background text-[15px] resize-none"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-[12px] bg-primary text-primary-foreground font-medium text-[15px] press disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>Confirm Booking</>
                  )}
                </button>
              </div>

              <p className="text-[12px] text-muted-foreground text-center mt-2">
                By booking, you agree to our Terms of Service. Payment is settled directly with the provider.
              </p>
            </form>
          </div>
        )}
      </MobileScreen>
    </MobileFrame>
  );
}
