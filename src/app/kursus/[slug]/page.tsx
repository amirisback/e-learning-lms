import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import {
  PASSING_SCORE,
  allCourses,
  getAllLessons,
  getCourseBySlug,
  getCourseDurationLabel,
  getInstructorById,
} from "@/lib/lms";
import { SiteShell } from "@/app/_components/site-shell";
import { EnrollCard } from "@/app/kursus/[slug]/enroll-card";
import { SyllabusAccordion } from "@/app/kursus/[slug]/syllabus-accordion";
import {
  BookOpenIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClockIcon,
  StarIcon,
  UsersIcon,
} from "@/app/_components/icons";

interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return allCourses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: CourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getCurrentDictionary();
  const course = getCourseBySlug(slug);
  if (!course) {
    return generatePageSeo({
      title: "Kursus Tidak Ditemukan",
      description: "Halaman kursus tidak tersedia.",
      locale,
      pathname: `/kursus/${slug}`,
      noIndex: true,
    });
  }

  return generatePageSeo({
    title: course.title,
    description: course.subtitle,
    locale,
    pathname: `/kursus/${course.slug}`,
  });
}

export default async function CourseDetailPage({
  params,
}: CourseDetailPageProps) {
  const { slug } = await params;
  const { dict } = await getCurrentDictionary();
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const instructor = getInstructorById(course.instructorId);
  const totalLessons = getAllLessons(course).length;

  return (
    <SiteShell>
      {/* Top Banner */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground"
          >
            <Link href="/" className="hover:text-primary">
              {dict.nav.home}
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5" />
            <Link href="/kursus" className="hover:text-primary">
              {dict.courses.title}
            </Link>
            <ChevronRightIcon className="h-3.5 w-3.5" />
            <span className="text-foreground">{course.categoryLabel}</span>
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  {course.categoryLabel}
                </span>
                <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                  Level {course.level}
                </span>
                {course.price === 0 && (
                  <span className="rounded-full bg-success px-3 py-1 text-xs font-bold text-success-foreground">
                    {dict.courses.free}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {course.title}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {course.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <StarIcon className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {course.rating.toFixed(1)}
                  <span className="font-normal text-muted-foreground">
                    ({course.reviewCount} ulasan)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UsersIcon className="h-4 w-4" />
                  {course.studentCount.toLocaleString("id-ID")} siswa
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpenIcon className="h-4 w-4" />
                  {totalLessons} materi + 1 kuis akhir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon className="h-4 w-4" />
                  {getCourseDurationLabel(course.totalMinutes)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Learning Outcomes */}
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-7">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {dict.courses.outcomesTitle}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                  >
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Syllabus */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {dict.courses.syllabusTitle}
                </h2>
                <p className="text-xs font-medium text-muted-foreground">
                  {course.modules.length} modul · {totalLessons} bab ·{" "}
                  {dict.courses.passingRule.replace(
                    "{score}",
                    String(PASSING_SCORE)
                  )}
                </p>
              </div>
              <div className="mt-4">
                <SyllabusAccordion
                  course={course}
                  finalQuizBadge={dict.courses.finalQuizBadge}
                  passingRule={dict.courses.passingRule.replace(
                    "{score}",
                    String(PASSING_SCORE)
                  )}
                />
              </div>
            </div>

            {/* Mentor Card */}
            {instructor && (
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-7">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {dict.courses.mentorTitle}
                </h2>
                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Image
                    src={instructor.avatar}
                    alt={instructor.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 shrink-0 rounded-full border border-border object-cover"
                  />
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {instructor.name}
                    </h3>
                    <p className="text-sm font-medium text-primary">
                      {instructor.role} · {instructor.company}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {instructor.bio}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {instructor.expertise.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {dict.courses.reviewsTitle}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {course.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {review.studentName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {review.role}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-bold text-warning">
                        <StarIcon className="h-3.5 w-3.5 fill-current" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-foreground">
                      “{review.comment}”
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Enrollment Sidebar */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <EnrollCard
                course={course}
                labels={{
                  enrollCta: dict.courses.enrollCta,
                  enrollFreeCta: dict.courses.enrollFreeCta,
                  resumeCta: dict.courses.resumeCta,
                  viewCertCta: dict.courses.viewCertCta,
                  includesTitle: dict.courses.includesTitle,
                  includeVideo: dict.courses.includeVideo,
                  includePdf: dict.courses.includePdf,
                  includeQuiz: dict.courses.includeQuiz,
                  includeCert: dict.courses.includeCert,
                  free: dict.courses.free,
                }}
              />
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
