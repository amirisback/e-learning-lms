"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Course } from "@/types/lms";
import {
  calculateCourseProgress,
  formatRupiah,
  getResumeLessonId,
} from "@/lib/lms";
import { enrollInCourse } from "@/lib/lms-storage";
import { useLmsStore } from "@/app/_hooks/use-lms-store";
import { ProgressBar } from "@/app/_components/progress-bar";
import {
  ArrowRightIcon,
  AwardIcon,
  CheckIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  PlayIcon,
} from "@/app/_components/icons";

interface EnrollCardLabels {
  enrollCta: string;
  enrollFreeCta: string;
  resumeCta: string;
  viewCertCta: string;
  includesTitle: string;
  includeVideo: string;
  includePdf: string;
  includeQuiz: string;
  includeCert: string;
  free: string;
}

interface EnrollCardProps {
  course: Course;
  labels: EnrollCardLabels;
}

export function EnrollCard({ course, labels }: EnrollCardProps) {
  const router = useRouter();
  const store = useLmsStore();
  const progress = store.enrollments[course.slug] ?? null;

  const progressSummary = progress
    ? calculateCourseProgress(course, progress.completedLessonIds)
    : null;
  const resumeLessonId = progress ? getResumeLessonId(course, progress) : "";
  const isFree = course.price === 0;

  const handleEnrollAndStart = (): void => {
    const nextState = enrollInCourse(course);
    const enrolled = nextState.enrollments[course.slug];
    const targetLesson = getResumeLessonId(course, enrolled);
    const query = targetLesson
      ? `?lesson=${encodeURIComponent(targetLesson)}`
      : "";
    router.push(`/belajar/${course.slug}${query}`);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Image
          src={course.coverImage}
          alt={course.title}
          width={640}
          height={360}
          priority
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-6">
        <div className="flex items-baseline gap-2.5">
          {isFree ? (
            <span className="text-3xl font-extrabold text-success">
              {labels.free}
            </span>
          ) : (
            <>
              <span className="text-3xl font-extrabold text-foreground">
                {formatRupiah(course.price)}
              </span>
              {course.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatRupiah(course.originalPrice)}
                </span>
              )}
            </>
          )}
        </div>

        {progress && progressSummary && (
          <div className="mt-4 rounded-xl border border-border bg-muted/50 p-3.5">
            <ProgressBar
              value={progressSummary.percentage}
              label={`Progres: ${progressSummary.completedCount}/${progressSummary.totalLessons} bab`}
            />
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleEnrollAndStart}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {progress
              ? labels.resumeCta
              : isFree
                ? labels.enrollFreeCta
                : labels.enrollCta}
            <ArrowRightIcon className="h-4 w-4" />
          </button>

          {progress?.certificateCode && (
            <Link
              href={`/sertifikat/${progress.certificateCode}`}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-success/40 bg-success-soft px-4 text-sm font-semibold text-success transition-colors hover:bg-success/15"
            >
              <AwardIcon className="h-4 w-4" />
              {labels.viewCertCta}
            </Link>
          )}

          {progress && resumeLessonId && (
            <p className="text-center text-xs text-muted-foreground">
              Progres belajarmu tersimpan otomatis di perangkat ini.
            </p>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {labels.includesTitle}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm text-foreground">
            <li className="flex items-start gap-2.5">
              <PlayIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{labels.includeVideo}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FileTextIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{labels.includePdf}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ClipboardCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{labels.includeQuiz}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{labels.includeCert}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
