import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CURRENT_USER } from "@/lib/warehouse-data";
import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  searchPlaceholder?: string;
};

export function TopBar({ title, subtitle, action, searchPlaceholder = "Search…" }: Props) {
  return (
    <header className="sticky top-0 z-10 h-14 bg-background/85 backdrop-blur border-b border-border">
      <div className="h-full px-6 flex items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold text-foreground truncate leading-tight">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-[11.5px] text-muted-foreground leading-tight">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex-1" />

        <div className="relative hidden lg:block w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            className="h-8 pl-8 text-[13px] bg-muted/40 border-border"
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground bg-background border border-border rounded px-1.5 py-0.5">
            ⌘K
          </kbd>
        </div>

        {action}

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 relative text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
        </Button>

        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[12px] font-semibold">
          {CURRENT_USER.initials}
        </div>
      </div>
    </header>
  );
}
