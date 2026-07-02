import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowLeft, Phone, MessageCircle, ShieldCheck, Info, Loader as Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getProviderById } from "@/lib/api";
import { type Provider } from "@/lib/supabase";
import { MobileFrame } from "@/components/servora/MobileFrame";
import { MobileScreen } from "@/components/servora/MobileScreen";
import { BottomNav } from "@/components/servora/BottomNav";
import { PriceBadge } from "@/components/servora/PriceBadge";

export const Route = createFileRoute("/contact/$providerId")({
  head: ({ params }) => ({
    meta: [
      { title: `Contact Provider — Servora` },
      { name: "description", content: "Contact the provider directly. Servora only connects — no bookings or payments." },
    ],
  }),
  component: ContactScreen,
});

function ContactScreen() {
  const { providerId } = Route.useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);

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

  const handleContact = () => {
    toast.success("Lead Recorded Successfully", { duration: 2000 });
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

  const avatarTone = provider.is_verified ? 'teal' : 'amber';

  return (
    <MobileFrame>
      <MobileScreen
        header={
          <header className="bg-card px-4 pt-12 pb-4 border-b border-border flex items-center gap-3 animate-fade-down">
            <button
              onClick={() => navigate({ to: "/providers/$category/$providerId", params: { category: provider.category?.slug || 'other', providerId: provider.id } })}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary press"
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[17px] font-semibold">Contact Provider</h1>
          </header>
        }
        footer={<BottomNav active="search" />}
      >
        <div className="px-5 pt-5 animate-fade-up">
          <div className="card-soft p-4 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${
              provider.is_verified ? 'bg-teal-deep text-white' : 'bg-warning-bg text-warning'
            }`}>
              {provider.business_name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[15px] truncate">{provider.business_name}</span>
                {provider.is_verified && <ShieldCheck size={15} className="text-success shrink-0" />}
              </div>
              <div className="text-[12px] text-muted-foreground">Trust Score {provider.trust_score}/100</div>
            </div>
            <div className="text-right">
              <PriceBadge tier={getPriceTier(provider.price)} />
              <div className="font-bold text-[15px] mt-0.5">Rs {provider.price}</div>
            </div>
          </div>
        </div>

        <div className="px-5 mt-5 flex flex-col gap-3">
          <ContactCard
            icon={<Phone size={22} />}
            title="Call Provider"
            subtitle="Direct phone call"
            action="Call Now"
            onClick={handleContact}
            style={{ animationDelay: "80ms" }}
          />
          <ContactCard
            icon={<MessageCircle size={22} />}
            title="WhatsApp"
            subtitle="Start Conversation"
            action="Open WhatsApp"
            onClick={handleContact}
            style={{ animationDelay: "160ms" }}
            variant="success"
          />
        </div>

        <div className="px-5 mt-5 animate-fade-up" style={{ animationDelay: "240ms" }}>
          <div className="rounded-[12px] bg-secondary border-l-4 border-primary px-4 py-3 flex gap-2">
            <Info size={16} className="text-primary shrink-0 mt-0.5" />
            <p className="text-[12px] text-muted-foreground leading-relaxed">
              Servora only connects customers with verified service providers. Bookings, negotiations and payments happen
              directly between both parties.
            </p>
          </div>
        </div>

        <div className="px-5 mt-6 flex flex-col gap-3">
          <button
            onClick={() => navigate({ to: "/providers/$category", params: { category: provider.category?.slug || 'other' } })}
            className="w-full rounded-[12px] bg-primary text-primary-foreground py-3.5 font-medium press min-h-[48px]"
          >
            Find Another Provider
          </button>
          <button
            onClick={() => navigate({ to: "/home" })}
            className="w-full rounded-[12px] border border-primary text-primary py-3.5 font-medium press min-h-[48px]"
          >
            Back To Home
          </button>
        </div>

        <div className="px-5 mt-8 text-center animate-fade-up pb-6" style={{ animationDelay: "320ms" }}>
          <div className="w-14 h-14 rounded-full mx-auto bg-success-bg flex items-center justify-center">
            <ShieldCheck size={26} className="text-success" />
          </div>
          <h2 className="mt-3 text-[17px] font-bold">Thank You for Using Servora</h2>
          <p className="text-[13px] text-muted-foreground mt-1 max-w-xs mx-auto">
            Helping customers make informed decisions before hiring local professionals.
          </p>
          <footer className="mt-8 text-[11px] text-muted-foreground">
            Servora MVP · Version 1.0 · Startup Incubation Demo
          </footer>
        </div>
      </MobileScreen>
    </MobileFrame>
  );
}

function ContactCard({
  icon, title, subtitle, action, onClick, variant = "primary", style,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action: string;
  onClick: () => void;
  variant?: "primary" | "success";
  style?: React.CSSProperties;
}) {
  const iconClass = variant === "success" ? "bg-success-bg text-success" : "bg-secondary text-primary";
  const btnClass = variant === "success"
    ? "bg-success text-white"
    : "bg-primary text-primary-foreground";
  return (
    <div className="card-soft p-4 press hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all animate-fade-up" style={style}>
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${iconClass}`}>{icon}</div>
        <div className="flex-1">
          <div className="font-semibold text-[15px]">{title}</div>
          <div className="text-[12px] text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      <button
        onClick={onClick}
        className={`mt-3 w-full rounded-[12px] py-2.5 text-[14px] font-medium press min-h-[44px] ${btnClass}`}
      >
        {action}
      </button>
    </div>
  );
}
