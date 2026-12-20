import type {
  CertificateRecord,
  Course,
  CourseProgress,
  LmsStoreState,
  QuizAttempt,
} from "@/types/lms";
import {
  DEMO_CERTIFICATE_CODE,
  buildDemoCertificate,
  canUnlockCertificate,
  generateCertificateCode,
  getAllLessons,
  getCourseDurationLabel,
  getInstructorById,
  gradeQuiz,
} from "@/lib/lms";

export const LMS_STORAGE_KEY = "kelasmaju_lms_v1";
export const LMS_CHANGE_EVENT = "kelasmaju-lms-change";
const STORE_VERSION = 1;
export const DEFAULT_STUDENT_NAME = "Siswa KelasMaju";

const cachedDefaultSnapshot: LmsStoreState = createDefaultLmsState();
let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: LmsStoreState = cachedDefaultSnapshot;

export function getDefaultLmsSnapshot(): LmsStoreState {
  return cachedDefaultSnapshot;
}

export function getLmsClientSnapshot(): LmsStoreState {
  if (typeof window === "undefined") {
    return cachedDefaultSnapshot;
  }
  try {
    const raw = window.localStorage.getItem(LMS_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = loadLmsState();
    return cachedSnapshot;
  } catch {
    return cachedDefaultSnapshot;
  }
}

export function subscribeLmsStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handler = (): void => {
    cachedRaw = undefined;
    onStoreChange();
  };
  window.addEventListener("storage", handler);
  window.addEventListener(LMS_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LMS_CHANGE_EVENT, handler);
  };
}

export function createDefaultLmsState(): LmsStoreState {
  const demoCert = buildDemoCertificate();
  return {
    version: STORE_VERSION,
    studentName: DEFAULT_STUDENT_NAME,
    enrollments: {},
    certificates: {
      [DEMO_CERTIFICATE_CODE]: demoCert,
    },
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadLmsState(): LmsStoreState {
  if (typeof window === "undefined") {
    return createDefaultLmsState();
  }

  try {
    const raw = window.localStorage.getItem(LMS_STORAGE_KEY);
    if (!raw) return createDefaultLmsState();
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed) || parsed.version !== STORE_VERSION) {
      return createDefaultLmsState();
    }

    const demoCert = buildDemoCertificate();
    const certificates = isObject(parsed.certificates)
      ? ({
          ...parsed.certificates,
          [DEMO_CERTIFICATE_CODE]: demoCert,
        } as Record<string, CertificateRecord>)
      : { [DEMO_CERTIFICATE_CODE]: demoCert };

    const enrollments = isObject(parsed.enrollments)
      ? (parsed.enrollments as Record<string, CourseProgress>)
      : {};

    const studentName =
      typeof parsed.studentName === "string" && parsed.studentName.trim()
        ? parsed.studentName.trim()
        : DEFAULT_STUDENT_NAME;

    return {
      version: STORE_VERSION,
      studentName,
      enrollments,
      certificates,
    };
  } catch {
    return createDefaultLmsState();
  }
}

export function saveLmsState(state: LmsStoreState): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(LMS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = state;
    window.dispatchEvent(new Event(LMS_CHANGE_EVENT));
  } catch {
    // Gracefully ignore storage quota / private mode failures
  }
}

function maybeUnlockCertificate(
  state: LmsStoreState,
  course: Course,
  progress: CourseProgress
): { state: LmsStoreState; unlocked: CertificateRecord | null } {
  const eligibility = canUnlockCertificate(course, progress);
  if (!eligibility.eligible) {
    return { state, unlocked: null };
  }

  if (
    progress.certificateCode &&
    state.certificates[progress.certificateCode]
  ) {
    return { state, unlocked: state.certificates[progress.certificateCode] };
  }

  const now = new Date();
  const seed = `${now.getTime()}`.slice(-4);
  const code = generateCertificateCode(course.code, now.getFullYear(), seed);
  const instructor = getInstructorById(course.instructorId);

  const record: CertificateRecord = {
    code,
    courseSlug: course.slug,
    courseTitle: course.title,
    categoryLabel: course.categoryLabel,
    studentName: state.studentName || DEFAULT_STUDENT_NAME,
    instructorName: instructor?.name ?? "Tim Mentor KelasMaju",
    instructorRole: instructor?.role ?? "Instruktur Utama",
    issuedAt: now.toISOString(),
    quizScore: progress.bestQuizScore ?? 0,
    totalHours: getCourseDurationLabel(course.totalMinutes),
  };

  const updatedProgress: CourseProgress = {
    ...progress,
    certificateCode: code,
  };

  return {
    state: {
      ...state,
      enrollments: {
        ...state.enrollments,
        [course.slug]: updatedProgress,
      },
      certificates: {
        ...state.certificates,
        [code]: record,
      },
    },
    unlocked: record,
  };
}

export function enrollInCourse(course: Course): LmsStoreState {
  const state = loadLmsState();
  if (state.enrollments[course.slug]) {
    return state;
  }

  const lessons = getAllLessons(course);
  const newProgress: CourseProgress = {
    courseSlug: course.slug,
    enrolledAt: new Date().toISOString(),
    lastLessonId: lessons[0]?.id ?? "",
    completedLessonIds: [],
    bestQuizScore: null,
    quizPassed: false,
    quizAttempts: [],
    certificateCode: null,
  };

  const nextState: LmsStoreState = {
    ...state,
    enrollments: {
      ...state.enrollments,
      [course.slug]: newProgress,
    },
  };
  saveLmsState(nextState);
  return nextState;
}

export function setLastLesson(course: Course, lessonId: string): LmsStoreState {
  const baseState = enrollInCourse(course);
  const progress = baseState.enrollments[course.slug];
  if (!progress) return baseState;

  const nextState: LmsStoreState = {
    ...baseState,
    enrollments: {
      ...baseState.enrollments,
      [course.slug]: {
        ...progress,
        lastLessonId: lessonId,
      },
    },
  };
  saveLmsState(nextState);
  return nextState;
}

export function markLessonComplete(
  course: Course,
  lessonId: string,
  completed: boolean = true
): { state: LmsStoreState; unlocked: CertificateRecord | null } {
  const baseState = enrollInCourse(course);
  const progress = baseState.enrollments[course.slug];
  if (!progress) return { state: baseState, unlocked: null };

  const completedSet = new Set(progress.completedLessonIds);
  if (completed) {
    completedSet.add(lessonId);
  } else {
    completedSet.delete(lessonId);
  }

  const updatedProgress: CourseProgress = {
    ...progress,
    lastLessonId: lessonId,
    completedLessonIds: Array.from(completedSet),
  };

  const intermediateState: LmsStoreState = {
    ...baseState,
    enrollments: {
      ...baseState.enrollments,
      [course.slug]: updatedProgress,
    },
  };

  const { state: finalState, unlocked } = maybeUnlockCertificate(
    intermediateState,
    course,
    updatedProgress
  );
  saveLmsState(finalState);
  return { state: finalState, unlocked };
}

export function recordQuizAttempt(
  course: Course,
  answers: number[]
): {
  state: LmsStoreState;
  attempt: QuizAttempt;
  unlocked: CertificateRecord | null;
} {
  const baseState = enrollInCourse(course);
  const progress = baseState.enrollments[course.slug];
  const result = gradeQuiz(course.quiz, answers);
  const now = new Date();

  const attempt: QuizAttempt = {
    id: `attempt-${now.getTime()}`,
    courseSlug: course.slug,
    courseTitle: course.title,
    score: result.score,
    correctCount: result.correctCount,
    totalQuestions: result.totalQuestions,
    passed: result.passed,
    answers,
    submittedAt: now.toISOString(),
  };

  const bestQuizScore =
    progress.bestQuizScore === null
      ? result.score
      : Math.max(progress.bestQuizScore, result.score);

  const updatedProgress: CourseProgress = {
    ...progress,
    bestQuizScore,
    quizPassed: progress.quizPassed || result.passed,
    quizAttempts: [attempt, ...progress.quizAttempts].slice(0, 15),
  };

  const intermediateState: LmsStoreState = {
    ...baseState,
    enrollments: {
      ...baseState.enrollments,
      [course.slug]: updatedProgress,
    },
  };

  const { state: finalState, unlocked } = maybeUnlockCertificate(
    intermediateState,
    course,
    updatedProgress
  );
  saveLmsState(finalState);
  return { state: finalState, attempt, unlocked };
}

export function updateStudentName(name: string): LmsStoreState {
  const state = loadLmsState();
  const cleanName = name.trim() || DEFAULT_STUDENT_NAME;
  const updatedCertificates: Record<string, CertificateRecord> = {
    ...state.certificates,
  };

  for (const [code, cert] of Object.entries(updatedCertificates)) {
    if (!cert.isDemo) {
      updatedCertificates[code] = { ...cert, studentName: cleanName };
    }
  }

  const nextState: LmsStoreState = {
    ...state,
    studentName: cleanName,
    certificates: updatedCertificates,
  };
  saveLmsState(nextState);
  return nextState;
}

export function findCertificateByCode(code: string): CertificateRecord | null {
  const upper = code.trim().toUpperCase();
  if (upper === DEMO_CERTIFICATE_CODE) {
    return buildDemoCertificate();
  }
  const state = loadLmsState();
  const match = Object.values(state.certificates).find(
    (cert) => cert.code.toUpperCase() === upper
  );
  return match ?? null;
}
