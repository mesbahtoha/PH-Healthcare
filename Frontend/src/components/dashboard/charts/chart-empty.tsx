import { TrendingUp } from "lucide-react";

export function ChartEmpty({
  label = "No activity for this period yet",
  height = 260,
}: {
  label?: string;
  height?: number;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 px-4 text-center"
      style={{ height }}
    >
      <span className="rounded-full bg-card p-2 shadow-sm ring-1 ring-border">
        <TrendingUp className="h-5 w-5 text-muted-foreground/50" />
      </span>
      <p className="mt-3 text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground/70">
        New activity will appear here automatically.
      </p>
    </div>
  );
}
