export type CourseLevel = "Pemula" | "Menengah" | "Mahir";

export type LessonType = "video" | "reading";

export type CourseCategorySlug =
  | "pemrograman-web"
  | "data-analitik"
  | "desain-ui-ux"
  | "pemasaran-digital"
  | "manajemen-produk"
  | "produktivitas-karier";

export interface CategoryInfo {
  slug: CourseCategorySlug;
  name: string;
  description: string;
  icon: string;
  courseCount: number;
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  bio: string;
  expertise: string[];
  studentsCount: number;
  rating: number;
}

export interface LessonChapter {
  timestampSec: number;
  label: string;
  highlight: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  durationMinutes: number;
  isPreview?: boolean;
  summary: string;
  keyPoints: string[];
  readingBody: string[];
  codeSnippet?: string;
  pdfTitle: string;
  pdfFilename: string;
  videoChapters?: LessonChapter[];
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseReview {
  id: string;
  studentName: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Course {
  id: string;
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategorySlug;
  categoryLabel: string;
  level: CourseLevel;
  price: number;
  originalPrice?: number;
  coverImage: string;
  instructorId: string;
  rating: number;
  reviewCount: number;
  studentCount: number;
  totalMinutes: number;
  updatedAt: string;
  isPopular?: boolean;
  outcomes: string[];
  modules: CourseModule[];
  quiz: QuizQuestion[];
  reviews: CourseReview[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  courseTitle: string;
  quote: string;
  rating: number;
}

export interface QuizAttempt {
  id: string;
  courseSlug: string;
  courseTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  answers: number[];
  submittedAt: string;
}

export interface CourseProgress {
  courseSlug: string;
  enrolledAt: string;
  lastLessonId: string;
  completedLessonIds: string[];
  bestQuizScore: number | null;
  quizPassed: boolean;
  quizAttempts: QuizAttempt[];
  certificateCode: string | null;
}

export interface CertificateRecord {
  code: string;
  courseSlug: string;
  courseTitle: string;
  categoryLabel: string;
  studentName: string;
  instructorName: string;
  instructorRole: string;
  issuedAt: string;
  quizScore: number;
  totalHours: string;
  isDemo?: boolean;
}

export interface LmsStoreState {
  version: number;
  studentName: string;
  enrollments: Record<string, CourseProgress>;
  certificates: Record<string, CertificateRecord>;
}

export interface CourseFilterParams {
  search?: string;
  category?: string;
  level?: string;
  priceType?: "all" | "free" | "paid";
  sort?: "popular" | "newest" | "lowest-price";
}

export interface QuizGradeDetail {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizGradeResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  passingScore: number;
  details: QuizGradeDetail[];
}

export interface CourseProgressSummary {
  completedCount: number;
  totalLessons: number;
  percentage: number;
  isLessonsComplete: boolean;
}

export interface CertificateEligibility {
  eligible: boolean;
  lessonsComplete: boolean;
  quizPassed: boolean;
  progressPercent: number;
  bestQuizScore: number | null;
}
