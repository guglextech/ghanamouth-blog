import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { UssdPromo } from "@/components/layout/UssdPromo";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell">
      <div className="site-main">{children}</div>
      <SiteFooter />
      <UssdPromo />
    </div>
  );
}
