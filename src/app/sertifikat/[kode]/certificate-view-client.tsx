"use client";

import { useState } from "react";
import Link from "next/link";
import type { CertificateRecord } from "@/types/lms";
import { formatDateId } from "@/lib/lms";
import { useIsClient, useLmsStore } from "@/app/_hooks/use-lms-store";
import { CertificateCard } from "@/app/_components/certificate-card";
import {
  ArrowRightIcon,
  AwardIcon,
  CheckIcon,
  CopyIcon,
  PrinterIcon,
  ShieldCheckIcon,
} from "@/app/_components/icons";

interface CertificateViewLabels {
  pageTitle: string;
  verifiedBadge: string;
  demoNotice: string;
  presentedTo: string;
  completedCourse: string;
  verificationId: string;
  issuedDate: string;
  quizScore: string;
  instructor: string;
  issuer: string;
  printButton: string;
  copyLink: string;
  linkCopied: string;
  notFoundTitle: string;
  notFoundDesc: string;
  dashboard: string;
  catalog: string;
}

interface CertificateViewClientProps {
  code: string;
  initialCertificate: CertificateRecord | null;
  labels: CertificateViewLabels;
}

export function CertificateViewClient({
  code,
  initialCertificate,
  labels,
}: CertificateViewClientProps) {
  const isClient = useIsClient();
  const store = useLmsStore();
  const [copied, setCopied] = useState(false);

  const normalizedCode = code.trim().toUpperCase();
  const storedCert =
    Object.values(store.certificates).find(
      (cert) => cert.code.toUpperCase() === normalizedCode
    ) ?? null;
  const certificate = initialCertificate ?? storedCert;
  const checkedStorage = Boolean(initialCertificate) || isClient;

  const handlePrint = (): void => {
    window.print();
  };

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
  };

  if (!checkedStorage) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <div className="h-72 animate-pulse rounded-3xl border border-border bg-card" />
      </section>
    );
  }

  if (!certificate) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <AwardIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-foreground">
            {labels.notFoundTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {labels.notFoundDesc}
          </p>
          <p className="mt-3 font-mono text-xs font-semibold text-primary">
            Kode dicari: {code}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              {labels.dashboard}
            </Link>
            <Link
              href="/sertifikat/KMJ-DEMO-2026"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Lihat Contoh Demo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls (hidden during print) */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
            <ShieldCheckIcon className="h-4 w-4" />
            {labels.verifiedBadge}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {labels.pageTitle}
          </h1>
          {certificate.isDemo && (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {labels.demoNotice}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            {copied ? (
              <>
                <CheckIcon className="h-4 w-4 text-success" />
                {labels.linkCopied}
              </>
            ) : (
              <>
                <CopyIcon className="h-4 w-4" />
                {labels.copyLink}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <PrinterIcon className="h-4 w-4" />
            {labels.printButton}
          </button>
        </div>
      </div>

      {/* Print-Friendly Official Certificate */}
      <CertificateCard
        certificate={certificate}
        labels={{
          presentedTo: labels.presentedTo,
          completedCourse: labels.completedCourse,
          verificationId: labels.verificationId,
          issuedDate: labels.issuedDate,
          quizScore: labels.quizScore,
          instructor: labels.instructor,
          issuer: labels.issuer,
          verifiedBadge: labels.verifiedBadge,
        }}
      />

      {/* Metadata Verification Panel (hidden during print) */}
      <div className="no-print grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {labels.verificationId}
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-foreground">
            {certificate.code}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {labels.issuedDate}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {formatDateId(certificate.issuedAt)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {labels.quizScore}
          </p>
          <p className="mt-1 text-sm font-bold text-success">
            {certificate.quizScore} / 100 (Lulus)
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {labels.issuer}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            KelasMaju Akademi
          </p>
        </div>
      </div>
    </section>
  );
}
