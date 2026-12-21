import Image from "next/image";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generateWebsiteJsonLd } from "@/lib/seo";
import {
  allCategories,
  allCourses,
  allInstructors,
  allTestimonials,
} from "@/lib/lms";
import { SiteShell } from "@/app/_components/site-shell";
import { CourseCard } from "@/app/_components/course-card";
import {
  ArrowRightIcon,
  AwardIcon,
  BookOpenIcon,
  CategoryIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  GraduationCapIcon,
  ShieldCheckIcon,
  StarIcon,
} from "@/app/_components/icons";

export default async function HomePage() {
  const { locale, dict } = await getCurrentDictionary();
  const websiteJsonLd = generateWebsiteJsonLd(locale);
  const popularCourses = allCourses.slice(0, 6);

  const advantages = [
    {
      icon: BookOpenIcon,
      title: dict.home.adv1Title,
      desc: dict.home.adv1Desc,
    },
    {
      icon: ClipboardCheckIcon,
      title: dict.home.adv2Title,
      desc: dict.home.adv2Desc,
    },
    {
      icon: CheckCircleIcon,
      title: dict.home.adv3Title,
      desc: dict.home.adv3Desc,
    },
    {
      icon: AwardIcon,
      title: dict.home.adv4Title,
      desc: dict.home.adv4Desc,
    },
  ];

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/55 via-background to-background">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs">
              <GraduationCapIcon className="h-4 w-4" />
              {dict.home.heroBadge}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {dict.home.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {dict.home.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/kursus"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {dict.home.deployNow}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {dict.home.documentation}
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {dict.home.statStudents}
                </dt>
                <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  11.800+
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {dict.home.statCourses}
                </dt>
                <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  {allCourses.length} Kelas
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {dict.home.statCompletion}
                </dt>
                <dd className="mt-1 text-xl font-extrabold tracking-tight text-success sm:text-2xl">
                  94%
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-lg">
              <Image
                src="/images/hero-study.webp"
                alt="Pratinjau ruang belajar mandiri KelasMaju Akademi"
                width={640}
                height={440}
                priority
                className="h-auto w-full rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Skill Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            {dict.home.categoriesEyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.home.categoriesTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.home.categoriesSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allCategories.map((category) => (
            <Link
              key={category.slug}
              href={`/kursus?kategori=${category.slug}`}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <CategoryIcon name={category.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-foreground group-hover:text-primary">
                  {category.name}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Courses */}
      <section className="border-y border-border bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                {dict.home.popularEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {dict.home.popularTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.home.popularSubtitle}
              </p>
            </div>
            <Link
              href="/kursus"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {dict.home.viewAllCourses}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {popularCourses.map((course, idx) => (
              <CourseCard key={course.id} course={course} priority={idx < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* Self-Paced Advantages */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal">
            {dict.home.advantagesEyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.home.advantagesTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mentors */}
      <section className="border-y border-border bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              {dict.home.mentorsEyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.home.mentorsTitle}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {allInstructors.map((mentor) => (
              <article
                key={mentor.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-3.5">
                  <Image
                    src={mentor.avatar}
                    alt={mentor.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-foreground">
                      {mentor.name}
                    </h3>
                    <p className="truncate text-xs font-medium text-primary">
                      {mentor.role}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {mentor.company}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  {mentor.bio}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {mentor.expertise.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-success">
            {dict.home.testimonialsEyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.home.testimonialsTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {allTestimonials.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <StarIcon key={idx} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                “{item.quote}”
              </p>
              <footer className="mt-5 border-t border-border pt-4">
                <p className="text-sm font-bold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
                <p className="mt-1 text-xs font-medium text-primary">
                  {item.courseTitle}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-800 via-sky-700 to-teal-700 px-6 py-12 text-center text-white shadow-md sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl">
            {dict.home.ctaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-sky-100 sm:text-base">
            {dict.home.ctaSubtitle}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/kursus"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-sky-900 shadow-xs transition-colors hover:bg-sky-50"
            >
              {dict.home.ctaPrimary}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/sertifikat/KMJ-DEMO-2026"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <ShieldCheckIcon className="h-4 w-4" />
              {dict.home.ctaSecondary}
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
