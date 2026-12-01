import type { ReactNode } from "react";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { UssdPromo } from "@/components/layout/UssdPromo";

function HeaderFallback() {
  return <div className="site-top" style={{ minHeight: "4.25rem" }} aria-hidden />;
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <div className="site-main">{children}</div>
      <SiteFooter />
      <UssdPromo />
    </div>
  );
}
