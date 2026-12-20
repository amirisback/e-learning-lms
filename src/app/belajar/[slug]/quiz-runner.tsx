"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CertificateRecord, Course, QuizGradeResult } from "@/types/lms";
import { PASSING_SCORE, formatDurationSeconds, gradeQuiz } from "@/lib/lms";
import {
  AwardIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  ClockIcon,
  RotateCcwIcon,
  XIcon,
} from "@/app/_components/icons";

interface QuizRunnerLabels {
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
}

interface QuizRunnerProps {
  course: Course;
  lessonsComplete: boolean;
  existingCertCode: string | null;
  labels: QuizRunnerLabels;
  onSubmitAnswers: (answers: number[]) => CertificateRecord | null;
}

export function QuizRunner({
  course,
  lessonsComplete,
  existingCertCode,
  labels,
  onSubmitAnswers,
}: QuizRunnerProps) {
  const [answers, setAnswers] = useState<number[]>(
    Array(course.quiz.length).fill(-1)
  );
  const [result, setResult] = useState<QuizGradeResult | null>(null);
  const [unlockedCert, setUnlockedCert] = useState<CertificateRecord | null>(
    null
  );
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!timerActive || result) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, result]);

  const answeredCount = answers.filter((ans) => ans >= 0).length;

  const selectOption = (qIndex: number, optionIndex: number): void => {
    if (result) return;
    setValidationError(null);
    setAnswers((prev) => {
      const next = [...prev];
      next[qIndex] = optionIndex;
      return next;
    });
  };

  const handleSubmit = (): void => {
    if (answeredCount < course.quiz.length) {
      setValidationError(
        `Masih ada ${course.quiz.length - answeredCount} soal yang belum dijawab.`
      );
      return;
    }
    setTimerActive(false);
    const graded = gradeQuiz(course.quiz, answers, PASSING_SCORE);
    setResult(graded);
    const unlocked = onSubmitAnswers(answers);
    if (unlocked) {
      setUnlockedCert(unlocked);
    }
  };

  const handleRetake = (): void => {
    setAnswers(Array(course.quiz.length).fill(-1));
    setResult(null);
    setValidationError(null);
    setSecondsLeft(600);
    setTimerActive(false);
  };

  const certCode = unlockedCert?.code ?? existingCertCode;

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
            <ClipboardCheckIcon className="h-3.5 w-3.5" />
            {course.quiz.length} Soal · Lulus ≥ {PASSING_SCORE}%
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
            {labels.quizTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.quizIntro.replace("{score}", String(PASSING_SCORE))}
          </p>
        </div>

        {!result && (
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              onClick={() => setTimerActive((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ClockIcon className="h-4 w-4 text-primary" />
              {timerActive ? labels.pauseTimer : labels.startTimer}
            </button>
            <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
              Sisa waktu: {formatDurationSeconds(secondsLeft)}
            </span>
          </div>
        )}
      </div>

      {/* Result Banner */}
      {result && (
        <div
          className={`rounded-2xl border p-5 sm:p-6 ${
            result.passed
              ? "border-success/40 bg-success-soft"
              : "border-destructive/30 bg-destructive/10"
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  result.passed
                    ? "bg-success text-success-foreground"
                    : "bg-destructive text-destructive-foreground"
                }`}
              >
                {result.passed ? (
                  <AwardIcon className="h-6 w-6" />
                ) : (
                  <XIcon className="h-6 w-6" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-foreground">
                  {result.passed ? labels.passedTitle : labels.failedTitle}
                </h3>
                <p className="mt-0.5 text-sm text-foreground/85">
                  Benar {result.correctCount} dari {result.totalQuestions} soal
                  · Batas lulus {result.passingScore}%.
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {labels.scoreLabel}
              </p>
              <p
                className={`text-3xl font-extrabold tabular-nums ${
                  result.passed ? "text-success" : "text-destructive"
                }`}
              >
                {result.score}%
              </p>
            </div>
          </div>

          {result.passed && certCode && (
            <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-success/30 bg-card p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-success">
                  {labels.certificateUnlocked}
                </p>
                <p className="text-xs text-muted-foreground">
                  {labels.certificateUnlockedDesc}
                </p>
              </div>
              <Link
                href={`/sertifikat/${certCode}`}
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-success px-4 text-sm font-semibold text-success-foreground transition-opacity hover:opacity-90"
              >
                <AwardIcon className="h-4 w-4" />
                {labels.claimCertificate}
              </Link>
            </div>
          )}

          {result.passed && !certCode && !lessonsComplete && (
            <p className="mt-4 rounded-xl bg-card px-4 py-3 text-xs font-medium text-foreground">
              {labels.needLessonsFirst}
            </p>
          )}
        </div>
      )}

      {/* Question Progress Dots */}
      {!result && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Terjawab:{" "}
            <strong className="text-foreground">{answeredCount}</strong> /{" "}
            {course.quiz.length}
          </span>
          <div className="flex items-center gap-1.5">
            {course.quiz.map((q, idx) => (
              <span
                key={q.id}
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                  answers[idx] >= 0
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {idx + 1}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {course.quiz.map((question, qIdx) => {
          const detail = result?.details[qIdx];
          return (
            <fieldset
              key={question.id}
              className="rounded-2xl border border-border bg-background/60 p-5"
            >
              <legend className="text-sm font-bold leading-relaxed text-foreground sm:text-base">
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-secondary text-xs font-extrabold text-primary">
                  {qIdx + 1}
                </span>
                {question.question}
              </legend>

              <div className="mt-4 space-y-2.5">
                {question.options.map((option, optIdx) => {
                  const selected = answers[qIdx] === optIdx;
                  const isCorrectOption = optIdx === question.correctIndex;

                  let optionStyle =
                    "border-border bg-card hover:border-primary/50";
                  if (result) {
                    if (isCorrectOption) {
                      optionStyle = "border-success bg-success-soft/80";
                    } else if (selected && !isCorrectOption) {
                      optionStyle = "border-destructive bg-destructive/10";
                    } else {
                      optionStyle = "border-border bg-card opacity-75";
                    }
                  } else if (selected) {
                    optionStyle =
                      "border-primary bg-secondary/70 ring-2 ring-primary/25";
                  }

                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={selected}
                        disabled={Boolean(result)}
                        onChange={() => selectOption(qIdx, optIdx)}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="flex-1 text-foreground">{option}</span>
                      {result && isCorrectOption && (
                        <CheckCircleIcon className="h-4 w-4 shrink-0 text-success" />
                      )}
                    </label>
                  );
                })}
              </div>

              {detail && (
                <div className="mt-4 rounded-xl border border-border bg-card p-3.5 text-xs leading-relaxed">
                  <span className="font-bold text-primary">
                    {labels.explanation}:{" "}
                  </span>
                  <span className="text-muted-foreground">
                    {detail.explanation}
                  </span>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      {validationError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {validationError}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        {result ? (
          <button
            type="button"
            onClick={handleRetake}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcwIcon className="h-4 w-4" />
            {labels.retakeQuiz}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <ClipboardCheckIcon className="h-4 w-4" />
            {labels.submitQuiz}
          </button>
        )}
      </div>
    </div>
  );
}
