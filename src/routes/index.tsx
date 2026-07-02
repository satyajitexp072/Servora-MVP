import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Home as HomeIcon, Smartphone, Wrench } from "lucide-react";
import { MobileFrame } from "@/components/servora/MobileFrame";
import { MobileScreen } from "@/components/servora/MobileScreen";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Servora — Fair Prices. Verified Providers." },
      { name: "description", content: "Know the fair market price before you hire local electricians, plumbers, AC technicians and cleaners." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  return (
    <MobileFrame>
      <MobileScreen mainClassName="flex flex-col">
        <div className="relative bg-teal-deep text-white px-6 pt-14 pb-12 flex flex-col items-center text-center overflow-hidden shrink-0">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-teal-light/20 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-teal/30 blur-3xl" />

          <div className="relative animate-fade-down">
            <div
              className="w-20 h-20 rounded-[20px] flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(0,0,0,0.4)]"
              style={{ background: "var(--teal-light)" }}
            >
              <MapPin size={38} strokeWidth={2.2} className="text-teal-deep" />
            </div>
          </div>

          <h1 className="mt-5 text-[28px] font-bold leading-tight animate-fade-up" style={{ animationDelay: "80ms" }}>
            Servora
          </h1>
          <p
            className="mt-2 text-[16px] font-medium animate-fade-up"
            style={{ color: "var(--teal-soft)", animationDelay: "160ms" }}
          >
            Fair Prices. Verified Providers.
          </p>
        </div>

        <div className="px-6 mt-6 animate-fade-up shrink-0" style={{ animationDelay: "220ms" }}>
          <div className="card-soft p-5 flex items-center justify-between">
            <IllustrationStep icon={<HomeIcon size={20} />} label="Homeowner" />
            <Arrow />
            <IllustrationStep icon={<Smartphone size={20} />} label="Compare" highlight />
            <Arrow />
            <IllustrationStep icon={<Wrench size={20} />} label="Hire" />
          </div>
        </div>

        <div className="mt-auto px-6 pb-8 pt-6 flex flex-col gap-3 animate-fade-up shrink-0" style={{ animationDelay: "300ms" }}>
          <Link
            to="/home"
            className="w-full inline-flex items-center justify-center rounded-[12px] bg-primary text-primary-foreground font-medium text-[16px] py-4 shadow-soft hover:bg-primary-hover press min-h-[48px]"
          >
            Explore Services
          </Link>
          <p className="text-center text-[13px] text-muted-foreground">
            Compare prices before hiring trusted local professionals.
          </p>

          <div className="mt-2 flex items-center justify-center gap-2 text-[12px] text-muted-foreground">
            <ShieldCheck size={14} className="text-success" />
            <span>No accounts. No booking. Just transparency.</span>
          </div>
        </div>
      </MobileScreen>
    </MobileFrame>
  );
}

function IllustrationStep({ icon, label, highlight }: { icon: React.ReactNode; label: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
          highlight ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"
        }`}
      >
        {icon}
      </div>
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
    </div>
  );
}
function Arrow() {
  return <div className="flex-1 h-px bg-border mx-1" />;
}
