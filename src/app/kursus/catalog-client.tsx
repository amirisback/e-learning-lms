"use client";

import { useMemo, useState } from "react";
import type { CategoryInfo, Course } from "@/types/lms";
import { calculateCourseProgress, filterCourses } from "@/lib/lms";
import { useLmsStore } from "@/app/_hooks/use-lms-store";
import { CourseCard } from "@/app/_components/course-card";
import { RotateCcwIcon, SearchIcon, XIcon } from "@/app/_components/icons";

interface CatalogLabels {
  searchPlaceholder: string;
  allCategories: string;
  allLevels: string;
  allPrices: string;
  free: string;
  paid: string;
  levelLabel: string;
  priceLabel: string;
  sortLabel: string;
  sortPopular: string;
  sortNewest: string;
  sortLowestPrice: string;
  resetFilters: string;
  resultsCount: string;
  emptyTitle: string;
  emptyDesc: string;
}

interface CatalogClientProps {
  courses: Course[];
  categories: CategoryInfo[];
  initialCategory: string;
  initialLevel: string;
  initialPriceType: "all" | "free" | "paid";
  initialSearch: string;
  labels: CatalogLabels;
}

export function CatalogClient({
  courses,
  categories,
  initialCategory,
  initialLevel,
  initialPriceType,
  initialSearch,
  labels,
}: CatalogClientProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory || "all");
  const [level, setLevel] = useState(initialLevel || "all");
  const [priceType, setPriceType] = useState<"all" | "free" | "paid">(
    initialPriceType
  );
  const [sort, setSort] = useState<"popular" | "newest" | "lowest-price">(
    "popular"
  );
  const store = useLmsStore();
  const enrollments = store.enrollments;

  const filtered = useMemo(
    () => filterCourses(courses, { search, category, level, priceType, sort }),
    [courses, search, category, level, priceType, sort]
  );

  const hasActiveFilter =
    search.trim() !== "" ||
    category !== "all" ||
    level !== "all" ||
    priceType !== "all";

  const resetAll = (): void => {
    setSearch("");
    setCategory("all");
    setLevel("all");
    setPriceType("all");
    setSort("popular");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Filter Controls */}
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-input bg-background pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-2">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label={labels.levelLabel}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            >
              <option value="all">{labels.allLevels}</option>
              <option value="Pemula">Pemula</option>
              <option value="Menengah">Menengah</option>
              <option value="Mahir">Mahir</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={priceType}
              onChange={(e) =>
                setPriceType(e.target.value as "all" | "free" | "paid")
              }
              aria-label={labels.priceLabel}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            >
              <option value="all">{labels.allPrices}</option>
              <option value="free">{labels.free}</option>
              <option value="paid">{labels.paid}</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "popular" | "newest" | "lowest-price")
              }
              aria-label={labels.sortLabel}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
            >
              <option value="popular">
                {labels.sortLabel}: {labels.sortPopular}
              </option>
              <option value="newest">
                {labels.sortLabel}: {labels.sortNewest}
              </option>
              <option value="lowest-price">
                {labels.sortLabel}: {labels.sortLowestPrice}
              </option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
            }`}
          >
            {labels.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">
          {labels.resultsCount.replace("{count}", String(filtered.length))}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" />
            {labels.resetFilters}
          </button>
        )}
      </div>

      {/* Courses Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-foreground">
            {labels.emptyTitle}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {labels.emptyDesc}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <RotateCcwIcon className="h-4 w-4" />
            {labels.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const progress = enrollments[course.slug];
            const progressSummary = progress
              ? calculateCourseProgress(course, progress.completedLessonIds)
              : null;

            return (
              <CourseCard
                key={course.id}
                course={course}
                enrolled={Boolean(progress)}
                progressPercent={progressSummary?.percentage}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
