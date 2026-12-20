"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Course, QuizAttempt } from "@/types/lms";
import {
  DEMO_CERTIFICATE_CODE,
  calculateCourseProgress,
  formatDateId,
  getResumeLessonId,
} from "@/lib/lms";
import { updateStudentName } from "@/lib/lms-storage";
import { useLmsStore } from "@/app/_hooks/use-lms-store";
import { ProgressBar } from "@/app/_components/progress-bar";
import {
  ArrowRightIcon,
  AwardIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  EditIcon,
  GraduationCapIcon,
  ShieldCheckIcon,
} from "@/app/_components/icons";

interface DashboardLabels {
  studentNameLabel: string;
  studentNamePlaceholder: string;
  savedNotice: string;
  kpiEnrolled: string;
  kpiCompletedLessons: string;
  kpiAvgQuiz: string;
  kpiCertificates: string;
  myCoursesTitle: string;
  resumeButton: string;
  emptyCoursesTitle: string;
  emptyCoursesDesc: string;
  browseCourses: string;
  quizHistoryTitle: string;
  emptyQuizHistory: string;
  certificatesTitle: string;
  demoCertCard: string;
  openCertificate: string;
  statusPassed: string;
  statusRetry: string;
  save: string;
}

interface DashboardClientProps {
  courses: Course[];
  labels: DashboardLabels;
}

export function DashboardClient({ courses, labels }: DashboardClientProps) {
  const store = useLmsStore();
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const nameInput = nameDraft ?? store.studentName;

  const handleSaveName = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const updated = updateStudentName(nameInput);
    setNameDraft(updated.studentName);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 3000);
  };

  const enrolledItems = courses
    .filter((course) => Boolean(store.enrollments[course.slug]))
    .map((course) => {
      const progress = store.enrollments[course.slug];
      const summary = calculateCourseProgress(
        course,
        progress.completedLessonIds
      );
      const resumeLessonId = getResumeLessonId(course, progress);
      return { course, progress, summary, resumeLessonId };
    });

  const allAttempts: QuizAttempt[] = Object.values(store.enrollments)
    .flatMap((enrollment) => enrollment.quizAttempts)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const totalCompletedLessons = enrolledItems.reduce(
    (acc, item) => acc + item.summary.completedCount,
    0
  );

  const avgQuizScore =
    allAttempts.length > 0
      ? Math.round(
          allAttempts.reduce((acc, attempt) => acc + attempt.score, 0) /
            allAttempts.length
        )
      : null;

  const certificatesList = Object.values(store.certificates).sort((a, b) => {
    if (a.isDemo && !b.isDemo) return 1;
    if (!a.isDemo && b.isDemo) return -1;
    return b.issuedAt.localeCompare(a.issuedAt);
  });

  const earnedCertCount = certificatesList.filter((c) => !c.isDemo).length;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Editable Student Name & KPI Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveName}
          className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-5"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <EditIcon className="h-4 w-4" />
              {labels.studentNameLabel}
            </div>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder={labels.studentNamePlaceholder}
                aria-label={labels.studentNameLabel}
                className="h-11 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/25"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {labels.save}
              </button>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {savedFlag ? (
              <span className="font-semibold text-success">
                {labels.savedNotice}
              </span>
            ) : (
              "Nama ini otomatis dicetak pada setiap sertifikat yang berhasil kamu raih."
            )}
          </p>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-5">
            <BookOpenIcon className="h-5 w-5 text-primary" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground">
              {enrolledItems.length}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {labels.kpiEnrolled}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <CheckCircleIcon className="h-5 w-5 text-success" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground">
              {totalCompletedLessons}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {labels.kpiCompletedLessons}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <ClipboardCheckIcon className="h-5 w-5 text-teal" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground">
              {avgQuizScore !== null ? `${avgQuizScore}%` : "—"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {labels.kpiAvgQuiz}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <AwardIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground">
              {earnedCertCount}
            </p>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {labels.kpiCertificates}
            </p>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {labels.myCoursesTitle}
          </h2>
          <Link
            href="/kursus"
            className="text-xs font-semibold text-primary hover:underline"
          >
            + Tambah Kelas
          </Link>
        </div>

        {enrolledItems.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
              <GraduationCapIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">
              {labels.emptyCoursesTitle}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              {labels.emptyCoursesDesc}
            </p>
            <Link
              href="/kursus"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              {labels.browseCourses}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            {enrolledItems.map(
              ({ course, progress, summary, resumeLessonId }) => (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs sm:flex-row"
                >
                  <div className="relative aspect-video w-full shrink-0 bg-muted sm:aspect-auto sm:w-44">
                    <Image
                      src={course.coverImage}
                      alt={course.title}
                      width={320}
                      height={180}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      {course.categoryLabel}
                    </span>
                    <h3 className="mt-1 text-base font-bold leading-snug text-foreground">
                      {course.title}
                    </h3>
                    <div className="mt-3">
                      <ProgressBar
                        value={summary.percentage}
                        label={`${summary.completedCount}/${summary.totalLessons} bab selesai`}
                        size="sm"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>
                        Kuis:{" "}
                        <strong className="text-foreground">
                          {progress.bestQuizScore !== null
                            ? `${progress.bestQuizScore}%`
                            : "Belum dikerjakan"}
                        </strong>
                      </span>
                      {progress.quizPassed && (
                        <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                          {labels.statusPassed}
                        </span>
                      )}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <Link
                        href={`/belajar/${course.slug}${
                          resumeLessonId
                            ? `?lesson=${encodeURIComponent(resumeLessonId)}`
                            : ""
                        }`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        {labels.resumeButton}
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </Link>
                      {progress.certificateCode && (
                        <Link
                          href={`/sertifikat/${progress.certificateCode}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-success/40 bg-success-soft px-3.5 text-xs font-semibold text-success"
                        >
                          <AwardIcon className="h-3.5 w-3.5" />
                          Sertifikat
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>

      {/* Quiz History */}
      <section>
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {labels.quizHistoryTitle}
        </h2>
        {allAttempts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
            {labels.emptyQuizHistory}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Kursus</th>
                  <th className="px-5 py-3.5 font-semibold">Tanggal</th>
                  <th className="px-5 py-3.5 font-semibold">Skor</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allAttempts.map((attempt) => (
                  <tr key={attempt.id}>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {attempt.courseTitle}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {formatDateId(attempt.submittedAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-foreground">
                      {attempt.score}% ({attempt.correctCount}/
                      {attempt.totalQuestions})
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          attempt.passed
                            ? "bg-success-soft text-success"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {attempt.passed
                          ? labels.statusPassed
                          : labels.statusRetry}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/belajar/${attempt.courseSlug}?tab=quiz`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Buka Kuis
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Certificates */}
      <section>
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {labels.certificatesTitle}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {certificatesList.map((cert) => (
            <article
              key={cert.code}
              className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                {cert.code === DEMO_CERTIFICATE_CODE ? (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    {labels.demoCertCard}
                  </span>
                ) : (
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-success">
                    Terbit Resmi
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-base font-bold text-foreground">
                {cert.courseTitle}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {cert.studentName} · Skor {cert.quizScore}/100
              </p>
              <p className="mt-1 font-mono text-[11px] font-semibold text-primary">
                ID: {cert.code}
              </p>
              <div className="mt-auto pt-4">
                <Link
                  href={`/sertifikat/${cert.code}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {labels.openCertificate}
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
