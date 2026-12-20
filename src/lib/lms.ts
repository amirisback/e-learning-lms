import type {
  CertificateEligibility,
  CertificateRecord,
  Course,
  CourseFilterParams,
  CourseProgress,
  CourseProgressSummary,
  Instructor,
  Lesson,
  QuizGradeDetail,
  QuizGradeResult,
  QuizQuestion,
} from "@/types/lms";
import coursesJson from "@/data/courses.json";
import instructorsJson from "@/data/instructors.json";
import categoriesJson from "@/data/categories.json";
import testimonialsJson from "@/data/testimonials.json";
import demoCertificateJson from "@/data/demo-certificate.json";
import type { CategoryInfo, Testimonial } from "@/types/lms";

export const PASSING_SCORE = 75;
export const DEMO_CERTIFICATE_CODE = "KMJ-DEMO-2026";

export const allCourses: Course[] = coursesJson as Course[];
export const allInstructors: Instructor[] = instructorsJson as Instructor[];
export const allCategories: CategoryInfo[] = categoriesJson as CategoryInfo[];
export const allTestimonials: Testimonial[] = testimonialsJson as Testimonial[];

export function buildDemoCertificate(): CertificateRecord {
  return demoCertificateJson as CertificateRecord;
}

export function getCourseBySlug(slug: string): Course | undefined {
  return allCourses.find((course) => course.slug === slug);
}

export function getInstructorById(id: string): Instructor | undefined {
  return allInstructors.find((instructor) => instructor.id === id);
}

export function getAllLessons(course: Course): Lesson[] {
  return course.modules.flatMap((mod) => mod.lessons);
}

export function getLessonById(
  course: Course,
  lessonId: string
): Lesson | undefined {
  return getAllLessons(course).find((lesson) => lesson.id === lessonId);
}

export function getCourseDurationLabel(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (hours === 0) return `${mins} menit`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} menit`;
}

export function formatRupiah(price: number): string {
  if (price <= 0) return "Gratis";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDateId(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatDurationSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: number[],
  passingScore: number = PASSING_SCORE
): QuizGradeResult {
  if (questions.length === 0) {
    return {
      score: 0,
      correctCount: 0,
      totalQuestions: 0,
      passed: false,
      passingScore,
      details: [],
    };
  }

  let correctCount = 0;
  const details: QuizGradeDetail[] = questions.map((question, idx) => {
    const selectedIndex = answers[idx] ?? -1;
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: question.id,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const score = Math.round((correctCount / questions.length) * 100);
  return {
    score,
    correctCount,
    totalQuestions: questions.length,
    passed: score >= passingScore,
    passingScore,
    details,
  };
}

export function calculateCourseProgress(
  course: Course,
  completedLessonIds: string[]
): CourseProgressSummary {
  const lessons = getAllLessons(course);
  const totalLessons = lessons.length;
  if (totalLessons === 0) {
    return {
      completedCount: 0,
      totalLessons: 0,
      percentage: 0,
      isLessonsComplete: false,
    };
  }

  const validIds = new Set(lessons.map((lesson) => lesson.id));
  const completedUnique = new Set(
    completedLessonIds.filter((id) => validIds.has(id))
  );
  const completedCount = completedUnique.size;
  const percentage = Math.round((completedCount / totalLessons) * 100);

  return {
    completedCount,
    totalLessons,
    percentage,
    isLessonsComplete: completedCount === totalLessons,
  };
}

export function canUnlockCertificate(
  course: Course,
  progress: CourseProgress | undefined
): CertificateEligibility {
  if (!progress) {
    return {
      eligible: false,
      lessonsComplete: false,
      quizPassed: false,
      progressPercent: 0,
      bestQuizScore: null,
    };
  }

  const summary = calculateCourseProgress(course, progress.completedLessonIds);
  const quizPassed =
    progress.quizPassed &&
    progress.bestQuizScore !== null &&
    progress.bestQuizScore >= PASSING_SCORE;

  return {
    eligible: summary.isLessonsComplete && quizPassed,
    lessonsComplete: summary.isLessonsComplete,
    quizPassed,
    progressPercent: summary.percentage,
    bestQuizScore: progress.bestQuizScore,
  };
}

export function generateCertificateCode(
  courseCode: string,
  year: number = 2026,
  seed: string = "1001"
): string {
  const cleanCourse =
    courseCode
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4) || "CRS";
  const cleanSeed =
    seed
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(-4)
      .padStart(4, "0") || "0001";
  return `KMJ-${cleanCourse}-${year}-${cleanSeed}`;
}

export function getNextLesson(
  course: Course,
  currentLessonId: string
): Lesson | null {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === currentLessonId);
  if (index === -1 || index >= lessons.length - 1) return null;
  return lessons[index + 1] ?? null;
}

export function getPrevLesson(
  course: Course,
  currentLessonId: string
): Lesson | null {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === currentLessonId);
  if (index <= 0) return null;
  return lessons[index - 1] ?? null;
}

export function getResumeLessonId(
  course: Course,
  progress: CourseProgress | undefined
): string {
  const lessons = getAllLessons(course);
  if (lessons.length === 0) return "";
  if (
    progress?.lastLessonId &&
    lessons.some((lesson) => lesson.id === progress.lastLessonId)
  ) {
    return progress.lastLessonId;
  }
  const completedSet = new Set(progress?.completedLessonIds ?? []);
  const firstIncomplete = lessons.find(
    (lesson) => !completedSet.has(lesson.id)
  );
  return firstIncomplete?.id ?? lessons[0].id;
}

export function filterCourses(
  courses: Course[],
  params: CourseFilterParams
): Course[] {
  const query = (params.search ?? "").trim().toLowerCase();
  const category = params.category ?? "all";
  const level = params.level ?? "all";
  const priceType = params.priceType ?? "all";
  const sort = params.sort ?? "popular";

  const filtered = courses.filter((course) => {
    if (category !== "all" && category !== "" && course.category !== category) {
      return false;
    }
    if (level !== "all" && level !== "" && course.level !== level) {
      return false;
    }
    if (priceType === "free" && course.price > 0) return false;
    if (priceType === "paid" && course.price === 0) return false;

    if (query) {
      const instructor = getInstructorById(course.instructorId);
      const haystack = [
        course.title,
        course.subtitle,
        course.categoryLabel,
        course.level,
        instructor?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === "newest") {
    sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } else if (sort === "lowest-price") {
    sorted.sort((a, b) => a.price - b.price);
  } else {
    sorted.sort((a, b) => b.studentCount - a.studentCount);
  }

  return sorted;
}
