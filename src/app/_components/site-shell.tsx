import type { ReactNode } from "react";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { SiteHeader } from "@/app/_components/site-header";
import { SiteFooter } from "@/app/_components/site-footer";

interface SiteShellProps {
  children: ReactNode;
}

export async function SiteShell({ children }: SiteShellProps) {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader
        labels={{
          appName: dict.common.appName,
          home: dict.nav.home,
          catalog: dict.nav.catalog,
          dashboard: dict.nav.dashboard,
          certificateDemo: dict.nav.certificateDemo,
          startLearning: dict.nav.startLearning,
          menu: dict.nav.menu,
          close: dict.common.close,
        }}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        labels={{
          appName: dict.common.appName,
          tagline: dict.footer.tagline,
          colLearning: dict.footer.colLearning,
          colCategories: dict.footer.colCategories,
          colVerification: dict.footer.colVerification,
          home: dict.nav.home,
          catalog: dict.nav.catalog,
          dashboard: dict.nav.dashboard,
          certificateDemo: dict.nav.certificateDemo,
          copyright: dict.footer.copyright,
        }}
      />
    </div>
  );
}
