import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { allCategories, allCourses } from "@/lib/lms";
import { SiteShell } from "@/app/_components/site-shell";
import { CatalogClient } from "@/app/kursus/catalog-client";

interface CoursesPageProps {
  searchParams: Promise<{
    kategori?: string;
    level?: string;
    harga?: string;
    q?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.courses.title,
    description: dict.courses.subtitle,
    locale,
    pathname: "/kursus",
  });
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const { dict } = await getCurrentDictionary();
  const params = await searchParams;

  const initialPrice =
    params.harga === "free" || params.harga === "paid" ? params.harga : "all";

  return (
    <SiteShell>
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {dict.courses.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.courses.subtitle}
          </p>
        </div>
      </section>

      <CatalogClient
        courses={allCourses}
        categories={allCategories}
        initialCategory={params.kategori ?? "all"}
        initialLevel={params.level ?? "all"}
        initialPriceType={initialPrice}
        initialSearch={params.q ?? ""}
        labels={{
          searchPlaceholder: dict.courses.searchPlaceholder,
          allCategories: dict.courses.allCategories,
          allLevels: dict.courses.allLevels,
          allPrices: dict.courses.allPrices,
          free: dict.courses.free,
          paid: dict.courses.paid,
          levelLabel: dict.courses.levelLabel,
          priceLabel: dict.courses.priceLabel,
          sortLabel: dict.courses.sortLabel,
          sortPopular: dict.courses.sortPopular,
          sortNewest: dict.courses.sortNewest,
          sortLowestPrice: dict.courses.sortLowestPrice,
          resetFilters: dict.courses.resetFilters,
          resultsCount: dict.courses.resultsCount,
          emptyTitle: dict.courses.emptyTitle,
          emptyDesc: dict.courses.emptyDesc,
        }}
      />
    </SiteShell>
  );
}
