import { Link } from "@tanstack/react-router";
import { Hop as Home, Search, Wrench } from "lucide-react";

type Active = "home" | "search";

export function BottomNav({ active }: { active: Active }) {
  const items: { key: Active; label: string; icon: typeof Home; to: string }[] = [
    { key: "home", label: "Home", icon: Home, to: "/home" },
    { key: "search", label: "Search", icon: Search, to: "/search" },
  ];
  return (
    <nav className="bg-card border-t border-border px-2 pt-2 pb-3 flex justify-around">
      {items.map(({ key, label, icon: Icon, to }) => {
        const isActive = key === active;
        return (
          <Link
            key={key}
            to={to}
            className="flex flex-col items-center gap-1 px-3 py-1.5 min-h-[48px] press"
          >
            <Icon
              size={22}
              strokeWidth={isActive ? 2.4 : 1.8}
              className={isActive ? "text-primary" : "text-muted-foreground"}
            />
            <span
              className={`text-[11px] ${isActive ? "text-primary font-semibold" : "text-muted-foreground"}`}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
