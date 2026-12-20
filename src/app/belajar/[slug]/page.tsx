import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { allCourses, getCourseBySlug } from "@/lib/lms";
import { ClassroomClient } from "@/app/belajar/[slug]/classroom-client";

interface ClassroomPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string; tab?: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return allCourses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: ClassroomPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getCurrentDictionary();
  const course = getCourseBySlug(slug);
  return generatePageSeo({
    title: course ? `Ruang Belajar: ${course.title}` : "Ruang Belajar",
    description: course?.subtitle ?? "Ruang belajar mandiri bebas distraksi.",
    locale,
    pathname: `/belajar/${slug}`,
    noIndex: true,
  });
}

export default async function ClassroomPage({
  params,
  searchParams,
}: ClassroomPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const { dict } = await getCurrentDictionary();
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  return (
    <ClassroomClient
      course={course}
      initialLessonParam={query.lesson}
      initialQuizMode={query.tab === "quiz"}
      labels={{
        curriculum: dict.player.curriculum,
        progress: dict.player.progress,
        tabSummary: dict.player.tabSummary,
        tabResources: dict.player.tabResources,
        tabQuiz: dict.player.tabQuiz,
        downloadPdf: dict.player.downloadPdf,
        pdfReady: dict.player.pdfReady,
        markCompleteNext: dict.player.markCompleteNext,
        markedComplete: dict.player.markedComplete,
        unmarkComplete: dict.player.unmarkComplete,
        prevLesson: dict.player.prevLesson,
        nextLesson: dict.player.nextLesson,
        openQuiz: dict.player.openQuiz,
        quizTitle: dict.player.quizTitle,
        quizIntro: dict.player.quizIntro,
        startTimer: dict.player.startTimer,
        pauseTimer: dict.player.pauseTimer,
        submitQuiz: dict.player.submitQuiz,
        retakeQuiz: dict.player.retakeQuiz,
        passedTitle: dict.player.passedTitle,
        failedTitle: dict.player.failedTitle,
        scoreLabel: dict.player.scoreLabel,
        explanation: dict.player.explanation,
        certificateUnlocked: dict.player.certificateUnlocked,
        certificateUnlockedDesc: dict.player.certificateUnlockedDesc,
        claimCertificate: dict.player.claimCertificate,
        needLessonsFirst: dict.player.needLessonsFirst,
        dashboard: dict.nav.dashboard,
      }}
    />
  );
}
