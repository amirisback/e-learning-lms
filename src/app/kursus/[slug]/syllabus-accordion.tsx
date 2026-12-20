"use client";

import { useState } from "react";
import type { Course } from "@/types/lms";
import {
  ChevronDownIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  PlayIcon,
} from "@/app/_components/icons";

interface SyllabusAccordionProps {
  course: Course;
  finalQuizBadge: string;
  passingRule: string;
}

export function SyllabusAccordion({
  course,
  finalQuizBadge,
  passingRule,
}: SyllabusAccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(
    course.modules.map((m) => m.id)
  );

  const toggle = (id: string): void => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-3">
      {course.modules.map((mod) => {
        const isOpen = openIds.includes(mod.id);
        return (
          <div
            key={mod.id}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <button
              type="button"
              onClick={() => toggle(mod.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50"
            >
              <div>
                <h3 className="text-sm font-bold text-foreground sm:text-base">
                  {mod.title}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {mod.description}
                </p>
              </div>
              <ChevronDownIcon
                className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <ul className="divide-y divide-border border-t border-border">
                {mod.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                        {lesson.type === "video" ? (
                          <PlayIcon className="h-4 w-4" />
                        ) : (
                          <FileTextIcon className="h-4 w-4" />
                        )}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {lesson.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {lesson.isPreview && (
                        <span className="hidden rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success sm:inline-block">
                          Preview
                        </span>
                      )}
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {lesson.durationMinutes} mnt
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      {/* Final Quiz Row */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-secondary/40 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ClipboardCheckIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">
              {finalQuizBadge}
            </p>
            <p className="text-xs text-muted-foreground">
              {course.quiz.length} soal pilihan ganda · {passingRule}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-primary">
          Wajib Lulus
        </span>
      </div>
    </div>
  );
}
