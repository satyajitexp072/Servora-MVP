import type { PriceTier } from "@/data/mock";

const map: Record<PriceTier, { label: string; className: string }> = {
  fair: { label: "Fair Price", className: "bg-success-bg text-success" },
  high: { label: "Slightly High", className: "bg-warning-bg text-warning" },
  expensive: { label: "Expensive", className: "bg-danger-bg text-danger" },
};

export function PriceBadge({ tier }: { tier: PriceTier }) {
  const b = map[tier];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${b.className}`}>
      {b.label}
    </span>
  );
}
