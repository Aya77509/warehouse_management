import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

type Props = {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  value: string;
  hint?: string;
  trend?: { value: string; up: boolean };
  tone?: "primary" | "success" | "warning" | "destructive";
  right?: ReactNode;
};

const toneMap = {
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning-foreground",
  destructive: "bg-destructive-soft text-destructive",
};

export function StatCard({ icon: Icon, label, value, hint, trend, tone = "primary", right }: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between">
        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", toneMap[tone])}>
          <Icon className="h-4.5 w-4.5" strokeWidth={2.25} />
        </div>
        {right}
      </div>
      <div className="mt-3">
        <div className="text-[12px] font-medium text-muted-foreground">{label}</div>
        <div className="mt-1 flex items-baseline gap-2">
          <div className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">
            {value}
          </div>
          {trend ? (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold",
                trend.up ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
              )}
            >
              {trend.up ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {trend.value}
            </span>
          ) : null}
        </div>
        {hint ? <div className="mt-1 text-[11.5px] text-muted-foreground">{hint}</div> : null}
      </div>
    </div>
  );
}
