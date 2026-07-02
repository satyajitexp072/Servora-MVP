export function ProgressBar({
  value,
  tone = "teal",
}: {
  value: number;
  tone?: "teal" | "grey" | "soft";
}) {
  const bg =
    tone === "teal"
      ? "bg-primary"
      : tone === "soft"
        ? "bg-teal-light"
        : "bg-muted-foreground/40";
  return (
    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
      <div
        className={`h-full rounded-full animate-bar ${bg}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
