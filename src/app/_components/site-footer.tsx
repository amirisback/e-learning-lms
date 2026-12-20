import Link from "next/link";
import { BrandMarkIcon, ShieldCheckIcon } from "@/app/_components/icons";
import { allCategories } from "@/lib/lms";

interface SiteFooterLabels {
  appName: string;
  tagline: string;
  colLearning: string;
  colCategories: string;
  colVerification: string;
  home: string;
  catalog: string;
  dashboard: string;
  certificateDemo: string;
  copyright: string;
}

interface SiteFooterProps {
  labels: SiteFooterLabels;
}

export function SiteFooter({ labels }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-border bg-card text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMarkIcon className="h-8 w-8 text-primary" />
              <span className="text-base font-bold tracking-tight">
                {labels.appName}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {labels.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {labels.colLearning}
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="transition-colors hover:text-primary">
                  {labels.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/kursus"
                  className="transition-colors hover:text-primary"
                >
                  {labels.catalog}
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-primary"
                >
                  {labels.dashboard}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {labels.colCategories}
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              {allCategories.slice(0, 4).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/kursus?kategori=${category.slug}`}
                    className="transition-colors hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {labels.colVerification}
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/sertifikat/KMJ-DEMO-2026"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                >
                  <ShieldCheckIcon className="h-4 w-4 text-success" />
                  {labels.certificateDemo}
                </Link>
              </li>
              <li className="text-xs leading-relaxed text-muted-foreground">
                ID Demo:{" "}
                <span className="font-mono font-semibold text-foreground">
                  KMJ-DEMO-2026
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>{labels.copyright.replace("{year}", String(year))}</p>
          <p>Belajar terarah, kuis otomatis, progres tersimpan lokal.</p>
        </div>
      </div>
    </footer>
  );
}
