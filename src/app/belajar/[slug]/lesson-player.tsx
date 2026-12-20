"use client";

import { useEffect, useState } from "react";
import type { Course, Lesson } from "@/types/lms";
import { formatDurationSeconds } from "@/lib/lms";
import {
  BookOpenIcon,
  CheckCircleIcon,
  PauseIcon,
  PlayIcon,
  Volume2Icon,
  VolumeXIcon,
} from "@/app/_components/icons";

interface LessonPlayerProps {
  course: Course;
  lesson: Lesson;
}

const SPEEDS = [1, 1.25, 1.5, 2] as const;

export function LessonPlayer({ course, lesson }: LessonPlayerProps) {
  const simulatedTotalSec = 360;
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [muted, setMuted] = useState(false);

  const speed = SPEEDS[speedIndex];

  useEffect(() => {
    if (!isPlaying || lesson.type !== "video") return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + speed;
        if (next >= simulatedTotalSec) {
          setIsPlaying(false);
          return simulatedTotalSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, lesson.type]);

  const chapters = lesson.videoChapters ?? [
    {
      timestampSec: 0,
      label: "Pengantar Materi",
      highlight: lesson.summary,
    },
  ];

  const activeChapter =
    [...chapters].reverse().find((ch) => elapsedSec >= ch.timestampSec) ??
    chapters[0];

  const progressRatio = Math.min(100, (elapsedSec / simulatedTotalSec) * 100);

  if (lesson.type === "reading") {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-teal">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-primary">
            <BookOpenIcon className="h-3.5 w-3.5" />
            Bacaan Terstruktur
          </span>
          <span className="text-muted-foreground">
            Estimasi baca {lesson.durationMinutes} menit
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
          {lesson.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {lesson.summary}
        </p>

        <div className="mt-6 space-y-4 text-sm leading-7 text-foreground sm:text-base">
          {lesson.readingBody.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {lesson.codeSnippet && (
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-100">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              Contoh Kode / Rumus
            </p>
            <pre className="font-mono text-xs leading-relaxed sm:text-sm">
              <code>{lesson.codeSnippet}</code>
            </pre>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-primary/20 bg-secondary/40 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Poin Penting
          </p>
          <ul className="mt-2.5 space-y-2 text-sm text-foreground">
            {lesson.keyPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-slate-950 text-white shadow-md">
      {/* Simulated Video Canvas */}
      <div className="relative flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-slate-900 via-sky-950 to-teal-950 p-5 sm:p-8">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-white/15 px-3 py-1 font-semibold text-sky-200 backdrop-blur-xs">
            {course.categoryLabel} · Bab Video Simulasi
          </span>
          <span className="font-mono text-sky-200/90">
            {isPlaying ? "Sedang Diputar" : "Siap Diputar"} · {speed}x
          </span>
        </div>

        <div className="my-auto flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Jeda video" : "Putar video"}
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-500 text-slate-950 shadow-lg transition-transform hover:scale-105 hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/50 sm:h-18 sm:w-18"
          >
            {isPlaying ? (
              <PauseIcon className="h-7 w-7 fill-current" />
            ) : (
              <PlayIcon className="ml-1 h-7 w-7 fill-current" />
            )}
          </button>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
            {activeChapter.label}
          </p>
          <h2 className="mt-1.5 max-w-xl text-lg font-bold leading-snug text-white sm:text-2xl">
            {lesson.title}
          </h2>
          <p className="mt-1.5 max-w-lg text-xs text-sky-100/85 sm:text-sm">
            {activeChapter.highlight}
          </p>
        </div>

        {/* Bottom Scrubber & Controls */}
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={simulatedTotalSec}
            value={Math.floor(elapsedSec)}
            onChange={(e) => setElapsedSec(Number(e.target.value))}
            aria-label="Posisi pemutaran video"
            className="h-1.5 w-full cursor-pointer accent-sky-400"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 font-semibold hover:bg-white/25"
              >
                {isPlaying ? (
                  <>
                    <PauseIcon className="h-3.5 w-3.5" /> Jeda
                  </>
                ) : (
                  <>
                    <PlayIcon className="h-3.5 w-3.5" /> Putar
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                {muted ? (
                  <VolumeXIcon className="h-4 w-4 text-rose-300" />
                ) : (
                  <Volume2Icon className="h-4 w-4 text-sky-200" />
                )}
              </button>
              <span className="font-mono tabular-nums text-sky-100">
                {formatDurationSeconds(elapsedSec)} /{" "}
                {formatDurationSeconds(simulatedTotalSec)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-sky-200/80 sm:inline">
                {Math.round(progressRatio)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setSpeedIndex((prev) => (prev + 1) % SPEEDS.length)
                }
                className="rounded-lg bg-white/15 px-2.5 py-1.5 font-mono font-semibold hover:bg-white/25"
              >
                {speed}x
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Jump Bar */}
      {chapters.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3 sm:px-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Segmen:
          </span>
          {chapters.map((chapter) => {
            const isCurrent =
              chapter.timestampSec === activeChapter.timestampSec;
            return (
              <button
                key={chapter.timestampSec}
                type="button"
                onClick={() => {
                  setElapsedSec(chapter.timestampSec);
                  setIsPlaying(true);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  isCurrent
                    ? "bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/50"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <span className="mr-1 font-mono text-[11px] text-sky-400">
                  {formatDurationSeconds(chapter.timestampSec)}
                </span>
                {chapter.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
