import type { CertificateRecord } from "@/types/lms";
import { formatDateId } from "@/lib/lms";
import {
  AwardIcon,
  BrandMarkIcon,
  ShieldCheckIcon,
} from "@/app/_components/icons";

interface CertificateCardLabels {
  presentedTo: string;
  completedCourse: string;
  verificationId: string;
  issuedDate: string;
  quizScore: string;
  instructor: string;
  issuer: string;
  verifiedBadge: string;
}

interface CertificateCardProps {
  certificate: CertificateRecord;
  labels: CertificateCardLabels;
}

function VerificationPattern({ code }: { code: string }) {
  const cells = Array.from({ length: 25 }, (_, i) => {
    const charCode = code.charCodeAt(i % Math.max(1, code.length)) + i * 17;
    return charCode % 2 === 0;
  });

  return (
    <div
      aria-hidden="true"
      className="grid h-16 w-16 grid-cols-5 gap-0.5 rounded-lg border border-slate-300 bg-white p-1.5"
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={filled ? "rounded-[1px] bg-slate-900" : "bg-transparent"}
        />
      ))}
    </div>
  );
}

export function CertificateCard({ certificate, labels }: CertificateCardProps) {
  return (
    <article className="print-certificate-sheet relative mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border-[6px] border-double border-primary/40 bg-white p-6 text-slate-900 shadow-lg sm:p-10 md:p-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-100/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-teal-100/60"
      />

      <div className="relative flex flex-col justify-between gap-8 rounded-2xl border border-slate-200 p-6 sm:p-8">
        <header className="flex flex-col items-center justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <BrandMarkIcon className="h-10 w-10 text-sky-700" />
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">
                KelasMaju Akademi
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-sky-700">
                Sertifikat Kelulusan Resmi
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheckIcon className="h-4 w-4 text-emerald-700" />
            {labels.verifiedBadge}
          </span>
        </header>

        <div className="py-4 text-center sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {labels.presentedTo}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            {certificate.studentName}
          </h2>
          <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-gradient-to-r from-sky-700 to-teal-600" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {labels.completedCourse}
          </p>
          <p className="mt-3 text-xl font-bold text-sky-800 sm:text-2xl">
            {certificate.courseTitle}
          </p>
          <p className="mt-1.5 text-xs font-medium text-slate-500">
            Kategori: {certificate.categoryLabel} · Durasi Kurikulum:{" "}
            {certificate.totalHours}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-3 sm:items-end">
          <div className="text-center sm:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {labels.instructor}
            </p>
            <p className="mt-2 font-serif text-lg font-bold italic text-sky-900">
              {certificate.instructorName}
            </p>
            <p className="text-xs text-slate-600">
              {certificate.instructorRole}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-500/70 bg-amber-50 text-amber-700">
              <AwardIcon className="h-7 w-7" />
            </div>
            <p className="text-xs font-semibold text-emerald-800">
              {labels.quizScore}: {certificate.quizScore}/100
            </p>
            <p className="text-[11px] text-slate-500">
              {labels.issuedDate}: {formatDateId(certificate.issuedAt)}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 sm:items-end">
            <VerificationPattern code={certificate.code} />
            <div className="text-center sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {labels.verificationId}
              </p>
              <p className="font-mono text-xs font-bold text-slate-900">
                {certificate.code}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
