import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { allCourses } from "@/lib/lms";
import { SiteShell } from "@/app/_components/site-shell";
import { DashboardClient } from "@/app/dashboard/dashboard-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.dashboard.title,
    description: dict.dashboard.subtitle,
    locale,
    pathname: "/dashboard",
  });
}

export default async function DashboardPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <SiteShell>
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {dict.dashboard.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.dashboard.subtitle}
          </p>
        </div>
      </section>

      <DashboardClient
        courses={allCourses}
        labels={{
          studentNameLabel: dict.dashboard.studentNameLabel,
          studentNamePlaceholder: dict.dashboard.studentNamePlaceholder,
          savedNotice: dict.dashboard.savedNotice,
          kpiEnrolled: dict.dashboard.kpiEnrolled,
          kpiCompletedLessons: dict.dashboard.kpiCompletedLessons,
          kpiAvgQuiz: dict.dashboard.kpiAvgQuiz,
          kpiCertificates: dict.dashboard.kpiCertificates,
          myCoursesTitle: dict.dashboard.myCoursesTitle,
          resumeButton: dict.dashboard.resumeButton,
          emptyCoursesTitle: dict.dashboard.emptyCoursesTitle,
          emptyCoursesDesc: dict.dashboard.emptyCoursesDesc,
          browseCourses: dict.dashboard.browseCourses,
          quizHistoryTitle: dict.dashboard.quizHistoryTitle,
          emptyQuizHistory: dict.dashboard.emptyQuizHistory,
          certificatesTitle: dict.dashboard.certificatesTitle,
          demoCertCard: dict.dashboard.demoCertCard,
          openCertificate: dict.dashboard.openCertificate,
          statusPassed: dict.dashboard.statusPassed,
          statusRetry: dict.dashboard.statusRetry,
          save: dict.common.save,
        }}
      />
    </SiteShell>
  );
}
