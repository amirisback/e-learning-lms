import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/types/lms";
import {
  formatRupiah,
  getAllLessons,
  getCourseDurationLabel,
  getInstructorById,
} from "@/lib/lms";
import { BookOpenIcon, ClockIcon, StarIcon } from "@/app/_components/icons";
import { ProgressBar } from "@/app/_components/progress-bar";

interface CourseCardProps {
  course: Course;
  progressPercent?: number;
  enrolled?: boolean;
  priority?: boolean;
}

const levelBadgeClass: Record<Course["level"], string> = {
  Pemula: "bg-success-soft text-success",
  Menengah: "bg-secondary text-secondary-foreground",
  Mahir: "bg-warning-soft text-warning",
};

export function CourseCard({
  course,
  progressPercent,
  enrolled = false,
  priority = false,
}: CourseCardProps) {
  const instructor = getInstructorById(course.instructorId);
  const lessonCount = getAllLessons(course).length;
  const isFree = course.price === 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <Link
        href={`/kursus/${course.slug}`}
        className="relative block aspect-video w-full overflow-hidden bg-muted"
      >
        <Image
          src={course.coverImage}
          alt={course.title}
          width={640}
          height={360}
          priority={priority}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-background/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-xs backdrop-blur-xs">
            {course.categoryLabel}
          </span>
        </div>
        {isFree && (
          <span className="absolute top-3 right-3 rounded-full bg-success px-2.5 py-1 text-xs font-bold text-success-foreground shadow-xs">
            Gratis
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
          <span
            className={`rounded-md px-2 py-0.5 font-semibold ${levelBadgeClass[course.level]}`}
          >
            {course.level}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
            <StarIcon className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-foreground">
              {course.rating.toFixed(1)}
            </span>
            <span>({course.reviewCount})</span>
          </span>
        </div>

        <h3 className="text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
          <Link href={`/kursus/${course.slug}`}>{course.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.subtitle}
        </p>

        {instructor && (
          <div className="mt-4 flex items-center gap-2.5">
            <Image
              src={instructor.avatar}
              alt={instructor.name}
              width={28}
              height={28}
              className="h-7 w-7 rounded-full border border-border object-cover"
            />
            <span className="truncate text-xs font-medium text-muted-foreground">
              {instructor.name}
            </span>
          </div>
        )}

        {enrolled && typeof progressPercent === "number" && (
          <div className="mt-4 pt-1">
            <ProgressBar
              value={progressPercent}
              label="Progres belajar"
              size="sm"
            />
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <BookOpenIcon className="h-3.5 w-3.5" />
              {lessonCount} bab
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" />
              {getCourseDurationLabel(course.totalMinutes)}
            </span>
          </div>
          <div className="text-right">
            {isFree ? (
              <span className="text-sm font-bold text-success">Gratis</span>
            ) : (
              <div className="flex flex-col items-end">
                {course.originalPrice && (
                  <span className="text-[11px] text-muted-foreground line-through">
                    {formatRupiah(course.originalPrice)}
                  </span>
                )}
                <span className="text-sm font-bold text-primary">
                  {formatRupiah(course.price)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
