import { Link } from "@tanstack/react-router";
import { ShieldCheck, Star, MapPin, Briefcase } from "lucide-react";
import type { Provider } from "@/data/mock";
import { PriceBadge } from "./PriceBadge";

const toneMap = {
  teal: "bg-teal-deep text-white",
  amber: "bg-warning-bg text-warning",
  red: "bg-danger-bg text-danger",
};

export function ProviderCard({ provider, primary = false }: { provider: Provider; primary?: boolean }) {
  return (
    <div
      className={`card-soft p-4 press hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all ${
        primary ? "border border-teal/30" : "border border-transparent"
      }`}
    >
      <div className="flex gap-3">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${toneMap[provider.avatarTone]}`}
        >
          {provider.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-semibold text-foreground truncate">{provider.name}</h3>
            {provider.verified && <ShieldCheck size={16} className="text-success shrink-0" />}
          </div>
          <div className="flex items-center gap-3 mt-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Briefcase size={12} />{provider.experienceYears} yrs</span>
            <span className="inline-flex items-center gap-1"><MapPin size={12} />{provider.distanceKm} km</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div>
          <PriceBadge tier={provider.priceTier} />
          <div className="text-xl font-bold text-foreground mt-1">₹{provider.price}</div>
        </div>
        <div className="text-right">
          <div className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
            <Star size={14} className="fill-warning text-warning" />
            {provider.rating}
          </div>
          <div className="text-[11px] text-muted-foreground">{provider.jobs} Jobs</div>
        </div>
      </div>

      <Link
        to="/providers/$category/$providerId"
        params={{ category: provider.category, providerId: provider.id }}
        className={`mt-4 w-full inline-flex items-center justify-center rounded-[12px] py-2.5 text-sm font-medium press min-h-[44px] ${
          primary
            ? "bg-primary text-primary-foreground hover:bg-primary-hover shadow-soft"
            : "border border-primary text-primary hover:bg-secondary"
        }`}
      >
        View Profile
      </Link>
    </div>
  );
}
