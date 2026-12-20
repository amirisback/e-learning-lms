import { describe, it, expect } from "vitest";
import {
  PASSING_SCORE,
  allCourses,
  calculateCourseProgress,
  canUnlockCertificate,
  filterCourses,
  formatRupiah,
  generateCertificateCode,
  getAllLessons,
  getCourseDurationLabel,
  getNextLesson,
  getPrevLesson,
  getResumeLessonId,
  gradeQuiz,
} from "../lms";
import { generateLessonPdfBlob } from "../pdf-generator";
import type { CourseProgress } from "@/types/lms";

describe("LMS Domain Logic", () => {
  const sampleCourse = allCourses[0];
  const sampleLessons = getAllLessons(sampleCourse);

  describe("gradeQuiz", () => {
    it("passes quiz when score meets or exceeds 75%", () => {
      const answers = sampleCourse.quiz.map((q) => q.correctIndex);
      const result = gradeQuiz(sampleCourse.quiz, answers);
      expect(result.score).toBe(100);
      expect(result.passed).toBe(true);
      expect(result.passingScore).toBe(PASSING_SCORE);
      expect(result.correctCount).toBe(sampleCourse.quiz.length);
    });

    it("passes quiz at exact 75% threshold (3 of 4 correct)", () => {
      const answers = sampleCourse.quiz.map((q, idx) =>
        idx === 0 ? (q.correctIndex + 1) % q.options.length : q.correctIndex
      );
      const result = gradeQuiz(sampleCourse.quiz, answers);
      expect(result.score).toBe(75);
      expect(result.passed).toBe(true);
      expect(result.details[0]?.isCorrect).toBe(false);
    });

    it("fails quiz when score is below 75%", () => {
      const answers = sampleCourse.quiz.map((q, idx) =>
        idx < 2 ? q.correctIndex : (q.correctIndex + 1) % q.options.length
      );
      const result = gradeQuiz(sampleCourse.quiz, answers);
      expect(result.score).toBe(50);
      expect(result.passed).toBe(false);
    });

    it("handles empty question lists safely", () => {
      const result = gradeQuiz([], []);
      expect(result.score).toBe(0);
      expect(result.passed).toBe(false);
    });
  });

  describe("calculateCourseProgress", () => {
    it("returns 0% when no lessons are completed", () => {
      const summary = calculateCourseProgress(sampleCourse, []);
      expect(summary.percentage).toBe(0);
      expect(summary.completedCount).toBe(0);
      expect(summary.isLessonsComplete).toBe(false);
    });

    it("ignores duplicate or unknown lesson IDs", () => {
      const summary = calculateCourseProgress(sampleCourse, [
        sampleLessons[0].id,
        sampleLessons[0].id,
        "unknown-lesson-id",
      ]);
      expect(summary.completedCount).toBe(1);
      expect(summary.percentage).toBe(
        Math.round((1 / sampleLessons.length) * 100)
      );
    });

    it("returns 100% and marks complete when all lessons finished", () => {
      const summary = calculateCourseProgress(
        sampleCourse,
        sampleLessons.map((l) => l.id)
      );
      expect(summary.percentage).toBe(100);
      expect(summary.isLessonsComplete).toBe(true);
    });
  });

  describe("canUnlockCertificate", () => {
    it("blocks certificate when not enrolled", () => {
      const check = canUnlockCertificate(sampleCourse, undefined);
      expect(check.eligible).toBe(false);
    });

    it("blocks certificate when lessons 100% but quiz not passed", () => {
      const progress: CourseProgress = {
        courseSlug: sampleCourse.slug,
        enrolledAt: "2026-10-01T00:00:00.000Z",
        lastLessonId: sampleLessons[0].id,
        completedLessonIds: sampleLessons.map((l) => l.id),
        bestQuizScore: 50,
        quizPassed: false,
        quizAttempts: [],
        certificateCode: null,
      };
      const check = canUnlockCertificate(sampleCourse, progress);
      expect(check.eligible).toBe(false);
      expect(check.lessonsComplete).toBe(true);
      expect(check.quizPassed).toBe(false);
    });

    it("blocks certificate when quiz passed but lessons incomplete", () => {
      const progress: CourseProgress = {
        courseSlug: sampleCourse.slug,
        enrolledAt: "2026-10-01T00:00:00.000Z",
        lastLessonId: sampleLessons[0].id,
        completedLessonIds: [sampleLessons[0].id],
        bestQuizScore: 100,
        quizPassed: true,
        quizAttempts: [],
        certificateCode: null,
      };
      const check = canUnlockCertificate(sampleCourse, progress);
      expect(check.eligible).toBe(false);
      expect(check.quizPassed).toBe(true);
    });

    it("unlocks certificate when lessons 100% AND quiz >= 75%", () => {
      const progress: CourseProgress = {
        courseSlug: sampleCourse.slug,
        enrolledAt: "2026-10-01T00:00:00.000Z",
        lastLessonId: sampleLessons[sampleLessons.length - 1].id,
        completedLessonIds: sampleLessons.map((l) => l.id),
        bestQuizScore: 75,
        quizPassed: true,
        quizAttempts: [],
        certificateCode: null,
      };
      const check = canUnlockCertificate(sampleCourse, progress);
      expect(check.eligible).toBe(true);
      expect(check.progressPercent).toBe(100);
    });
  });

  describe("navigation, filters & helpers", () => {
    it("navigates next and previous lessons accurately", () => {
      expect(getPrevLesson(sampleCourse, sampleLessons[0].id)).toBeNull();
      expect(getNextLesson(sampleCourse, sampleLessons[0].id)?.id).toBe(
        sampleLessons[1].id
      );
      expect(
        getNextLesson(sampleCourse, sampleLessons[sampleLessons.length - 1].id)
      ).toBeNull();
    });

    it("resumes from lastLessonId when valid", () => {
      const progress: CourseProgress = {
        courseSlug: sampleCourse.slug,
        enrolledAt: "2026-10-01T00:00:00.000Z",
        lastLessonId: sampleLessons[1].id,
        completedLessonIds: [sampleLessons[0].id],
        bestQuizScore: null,
        quizPassed: false,
        quizAttempts: [],
        certificateCode: null,
      };
      expect(getResumeLessonId(sampleCourse, progress)).toBe(
        sampleLessons[1].id
      );
    });

    it("filters catalog by price, level, category, and search query", () => {
      const freeCourses = filterCourses(allCourses, { priceType: "free" });
      expect(freeCourses.length).toBeGreaterThan(0);
      expect(freeCourses.every((c) => c.price === 0)).toBe(true);

      const sqlSearch = filterCourses(allCourses, { search: "sql" });
      expect(sqlSearch.some((c) => c.slug === "dasar-sql-analisis-data")).toBe(
        true
      );

      const beginner = filterCourses(allCourses, { level: "Pemula" });
      expect(beginner.every((c) => c.level === "Pemula")).toBe(true);
    });

    it("formats prices, durations, and certificate codes cleanly", () => {
      expect(formatRupiah(0)).toBe("Gratis");
      expect(formatRupiah(199000)).toContain("199.000");
      expect(getCourseDurationLabel(195)).toBe("3 jam 15 menit");
      expect(generateCertificateCode("RNX", 2026, "4829")).toBe(
        "KMJ-RNX-2026-4829"
      );
    });

    it("generates a valid PDF blob for lesson handouts", async () => {
      const blob = generateLessonPdfBlob(sampleCourse, sampleLessons[0]);
      expect(blob.type).toBe("application/pdf");
      const text = await blob.text();
      expect(text.startsWith("%PDF-1.4")).toBe(true);
      expect(text.trim().endsWith("%%EOF")).toBe(true);
    });
  });
});
