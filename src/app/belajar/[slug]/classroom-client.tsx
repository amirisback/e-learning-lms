"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CertificateRecord, Course } from "@/types/lms";
import {
  PASSING_SCORE,
  calculateCourseProgress,
  getAllLessons,
  getNextLesson,
  getPrevLesson,
  getResumeLessonId,
} from "@/lib/lms";
import {
  enrollInCourse,
  markLessonComplete,
  recordQuizAttempt,
  setLastLesson,
} from "@/lib/lms-storage";
import { useLmsStore } from "@/app/_hooks/use-lms-store";
import { generateLessonPdfBlob } from "@/lib/pdf-generator";
import { ProgressBar } from "@/app/_components/progress-bar";
import { LessonPlayer } from "@/app/belajar/[slug]/lesson-player";
import { QuizRunner } from "@/app/belajar/[slug]/quiz-runner";
import {
  AwardIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleIcon,
  ClipboardCheckIcon,
  DownloadIcon,
  FileTextIcon,
  MenuIcon,
  PlayIcon,
  XIcon,
} from "@/app/_components/icons";

interface ClassroomLabels {
  curriculum: string;
  progress: string;
  tabSummary: string;
  tabResources: string;
  tabQuiz: string;
  downloadPdf: string;
  pdfReady: string;
  markCompleteNext: string;
  markedComplete: string;
  unmarkComplete: string;
  prevLesson: string;
  nextLesson: string;
  openQuiz: string;
  quizTitle: string;
  quizIntro: string;
  startTimer: string;
  pauseTimer: string;
  submitQuiz: string;
  retakeQuiz: string;
  passedTitle: string;
  failedTitle: string;
  scoreLabel: string;
  explanation: string;
  certificateUnlocked: string;
  certificateUnlockedDesc: string;
  claimCertificate: string;
  needLessonsFirst: string;
  dashboard: string;
}

interface ClassroomClientProps {
  course: Course;
  initialLessonParam?: string;
  initialQuizMode?: boolean;
  labels: ClassroomLabels;
}

export function ClassroomClient({
  course,
  initialLessonParam,
  initialQuizMode = false,
  labels,
}: ClassroomClientProps) {
  const allLessons = useMemo(() => getAllLessons(course), [course]);
  const defaultLessonId =
    initialLessonParam && allLessons.some((l) => l.id === initialLessonParam)
      ? initialLessonParam
      : (allLessons[0]?.id ?? "");

  const store = useLmsStore();
  const progress = store.enrollments[course.slug] ?? null;

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    initialLessonParam && allLessons.some((l) => l.id === initialLessonParam)
      ? initialLessonParam
      : null
  );
  const [mode, setMode] = useState<"lesson" | "quiz">(
    initialQuizMode ? "quiz" : "lesson"
  );
  const [activeTab, setActiveTab] = useState<"summary" | "resources">(
    "summary"
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    enrollInCourse(course);
  }, [course]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activeLessonId =
    selectedLessonId ??
    (progress ? getResumeLessonId(course, progress) : defaultLessonId);

  const activeLesson =
    allLessons.find((lesson) => lesson.id === activeLessonId) ?? allLessons[0];
  const completedIds = useMemo(
    () => progress?.completedLessonIds ?? [],
    [progress]
  );
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const summary = calculateCourseProgress(course, completedIds);
  const isLessonCompleted = activeLesson
    ? completedSet.has(activeLesson.id)
    : false;
  const prevLesson = activeLesson
    ? getPrevLesson(course, activeLesson.id)
    : null;
  const nextLesson = activeLesson
    ? getNextLesson(course, activeLesson.id)
    : null;

  const selectLesson = (lessonId: string): void => {
    setSelectedLessonId(lessonId);
    setMode("lesson");
    setActiveTab("summary");
    setDrawerOpen(false);
    setLastLesson(course, lessonId);
  };

  const openQuizMode = (): void => {
    setMode("quiz");
    setDrawerOpen(false);
  };

  const handleToggleComplete = (): void => {
    if (!activeLesson) return;
    const { unlocked } = markLessonComplete(
      course,
      activeLesson.id,
      !isLessonCompleted
    );
    if (unlocked) {
      setToast(`Sertifikat kelulusan terbuka: ${unlocked.code}`);
    }
  };

  const handleCompleteAndNext = (): void => {
    if (!activeLesson) return;
    const { unlocked } = markLessonComplete(course, activeLesson.id, true);
    if (unlocked) {
      setToast(`Selamat! Sertifikat terbuka: ${unlocked.code}`);
    }
    if (nextLesson) {
      selectLesson(nextLesson.id);
    } else {
      openQuizMode();
    }
  };

  const handleDownloadPdf = (): void => {
    if (!activeLesson) return;
    const blob = generateLessonPdfBlob(course, activeLesson);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeLesson.pdfFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast(`Mengunduh ${activeLesson.pdfFilename}`);
  };

  const handleQuizSubmit = (answers: number[]): CertificateRecord | null => {
    const { unlocked } = recordQuizAttempt(course, answers);
    if (unlocked) {
      setToast(`Sertifikat resmi terbit: ${unlocked.code}`);
    }
    return unlocked;
  };

  const curriculumSidebar = (
    <div className="flex h-full flex-col bg-card">
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">
            {labels.curriculum}
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup daftar kurikulum"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3">
          <ProgressBar
            value={summary.percentage}
            label={`${summary.completedCount}/${summary.totalLessons} materi selesai`}
            size="sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-4">
          {course.modules.map((mod) => (
            <div key={mod.id}>
              <p className="px-2 pb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {mod.title}
              </p>
              <ul className="space-y-1">
                {mod.lessons.map((lesson) => {
                  const active =
                    mode === "lesson" && activeLesson?.id === lesson.id;
                  const done = completedSet.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => selectLesson(lesson.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-xs transition-colors ${
                          active
                            ? "bg-secondary font-semibold text-secondary-foreground ring-1 ring-primary/30"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircleIcon className="h-4 w-4 text-success" />
                          ) : (
                            <CircleIcon className="h-4 w-4 text-muted-foreground" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug">
                            {lesson.title}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5 text-[11px] font-normal text-muted-foreground">
                            {lesson.type === "video" ? (
                              <PlayIcon className="h-3 w-3" />
                            ) : (
                              <FileTextIcon className="h-3 w-3" />
                            )}
                            {lesson.durationMinutes} mnt
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Quiz Entry */}
          <div className="border-t border-border pt-3">
            <button
              type="button"
              onClick={openQuizMode}
              className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-3 text-left text-xs transition-colors ${
                mode === "quiz"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "border border-primary/25 bg-secondary/40 text-foreground hover:bg-secondary"
              }`}
            >
              <ClipboardCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{labels.tabQuiz}</p>
                <p
                  className={`mt-0.5 text-[11px] ${
                    mode === "quiz"
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground"
                  }`}
                >
                  {progress?.bestQuizScore !== null &&
                  progress?.bestQuizScore !== undefined
                    ? `Skor terbaik: ${progress.bestQuizScore}% (${
                        progress.quizPassed ? "Lulus" : "Belum Lulus"
                      })`
                    : `${course.quiz.length} soal · Min ${PASSING_SCORE}%`}
                </p>
              </div>
            </button>

            {progress?.certificateCode && (
              <Link
                href={`/sertifikat/${progress.certificateCode}`}
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-success px-3 py-2.5 text-xs font-bold text-success-foreground transition-opacity hover:opacity-90"
              >
                <AwardIcon className="h-4 w-4" />
                {labels.claimCertificate}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Distraction-free Classroom Top Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/kursus/${course.slug}`}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Detail</span>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-foreground sm:text-base">
              {course.title}
            </h1>
            <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
              {summary.completedCount}/{summary.totalLessons} materi selesai (
              {summary.percentage}%)
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden h-9 items-center rounded-lg border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:inline-flex"
          >
            {labels.dashboard}
          </Link>
          {progress?.certificateCode && (
            <Link
              href={`/sertifikat/${progress.certificateCode}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-success px-3 text-xs font-bold text-success-foreground"
            >
              <AwardIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Sertifikat</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={labels.curriculum}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground lg:hidden"
          >
            <MenuIcon className="h-4 w-4" />
            <span>Silabus</span>
          </button>
        </div>
      </header>

      {/* Main Split View */}
      <div className="flex flex-1">
        {/* Learning Content Area */}
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-4xl space-y-6">
            {toast && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground shadow-xs"
              >
                <span>{toast}</span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Tutup notifikasi"
                  className="rounded p-1 hover:bg-background/50"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            )}

            {mode === "quiz" ? (
              <QuizRunner
                course={course}
                lessonsComplete={summary.isLessonsComplete}
                existingCertCode={progress?.certificateCode ?? null}
                labels={{
                  quizTitle: labels.quizTitle,
                  quizIntro: labels.quizIntro,
                  startTimer: labels.startTimer,
                  pauseTimer: labels.pauseTimer,
                  submitQuiz: labels.submitQuiz,
                  retakeQuiz: labels.retakeQuiz,
                  passedTitle: labels.passedTitle,
                  failedTitle: labels.failedTitle,
                  scoreLabel: labels.scoreLabel,
                  explanation: labels.explanation,
                  certificateUnlocked: labels.certificateUnlocked,
                  certificateUnlockedDesc: labels.certificateUnlockedDesc,
                  claimCertificate: labels.claimCertificate,
                  needLessonsFirst: labels.needLessonsFirst,
                }}
                onSubmitAnswers={handleQuizSubmit}
              />
            ) : activeLesson ? (
              <>
                <LessonPlayer
                  key={activeLesson.id}
                  course={course}
                  lesson={activeLesson}
                />

                {/* Lesson Action Bar */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!prevLesson}
                      onClick={() => prevLesson && selectLesson(prevLesson.id)}
                      className="inline-flex h-10 items-center gap-1 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                      {labels.prevLesson}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleComplete}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                        isLessonCompleted
                          ? "border-success/40 bg-success-soft text-success"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      }`}
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      {isLessonCompleted
                        ? labels.markedComplete
                        : "Tandai Selesai"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteAndNext}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
                  >
                    {nextLesson ? labels.markCompleteNext : labels.openQuiz}
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </div>

                {/* Tabs: Summary / PDF Resources */}
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div
                    role="tablist"
                    className="flex border-b border-border bg-muted/40 px-2 pt-2"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "summary"}
                      onClick={() => setActiveTab("summary")}
                      className={`rounded-t-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                        activeTab === "summary"
                          ? "border-b-2 border-primary bg-card text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {labels.tabSummary}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "resources"}
                      onClick={() => setActiveTab("resources")}
                      className={`rounded-t-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                        activeTab === "resources"
                          ? "border-b-2 border-primary bg-card text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {labels.tabResources}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      onClick={openQuizMode}
                      className="rounded-t-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                    >
                      {labels.tabQuiz}
                    </button>
                  </div>

                  <div className="p-5 sm:p-6">
                    {activeTab === "summary" ? (
                      <div className="space-y-4">
                        <p className="text-sm leading-relaxed text-foreground">
                          {activeLesson.summary}
                        </p>
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Poin Utama
                          </h3>
                          <ul className="mt-2.5 space-y-2 text-sm text-foreground">
                            {activeLesson.keyPoints.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2"
                              >
                                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                            <FileTextIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-foreground">
                              {activeLesson.pdfTitle}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {labels.pdfReady} ({activeLesson.pdfFilename})
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleDownloadPdf}
                          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
                        >
                          <DownloadIcon className="h-4 w-4" />
                          {labels.downloadPdf}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </main>

        {/* Desktop Right Sidebar Curriculum */}
        <aside className="hidden w-[340px] shrink-0 border-l border-border lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)]">
          {curriculumSidebar}
        </aside>
      </div>

      {/* Mobile Drawer Curriculum */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={labels.curriculum}
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative h-full w-full max-w-xs border-l border-border shadow-xl">
            {curriculumSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
