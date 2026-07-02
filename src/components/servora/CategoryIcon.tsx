import { Snowflake, Zap, Droplets, Sparkles, Scissors, Wrench } from "lucide-react";
import type { Category } from "@/data/mock";

const map = {
  snowflake: Snowflake,
  zap: Zap,
  droplets: Droplets,
  sparkles: Sparkles,
  scissors: Scissors,
  wrench: Wrench,
};

export function CategoryIcon({ name, size = 24, className = "" }: { name: Category["icon"]; size?: number; className?: string }) {
  const I = map[name];
  return <I size={size} strokeWidth={1.8} className={className} />;
}
