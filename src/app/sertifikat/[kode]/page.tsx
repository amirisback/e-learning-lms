import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { DEMO_CERTIFICATE_CODE, buildDemoCertificate } from "@/lib/lms";
import { SiteShell } from "@/app/_components/site-shell";
import { CertificateViewClient } from "@/app/sertifikat/[kode]/certificate-view-client";

interface CertificatePageProps {
  params: Promise<{ kode: string }>;
}

export async function generateMetadata({
  params,
}: CertificatePageProps): Promise<Metadata> {
  const { kode } = await params;
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: `${dict.certificate.pageTitle} (${kode.toUpperCase()})`,
    description: dict.certificate.completedCourse,
    locale,
    pathname: `/sertifikat/${kode}`,
    noIndex: kode.toUpperCase() !== DEMO_CERTIFICATE_CODE,
  });
}

export default async function CertificatePage({
  params,
}: CertificatePageProps) {
  const { kode } = await params;
  const { dict } = await getCurrentDictionary();
  const normalizedCode = decodeURIComponent(kode).trim().toUpperCase();
  const initialCertificate =
    normalizedCode === DEMO_CERTIFICATE_CODE ? buildDemoCertificate() : null;

  return (
    <SiteShell>
      <CertificateViewClient
        code={normalizedCode}
        initialCertificate={initialCertificate}
        labels={{
          pageTitle: dict.certificate.pageTitle,
          verifiedBadge: dict.certificate.verifiedBadge,
          demoNotice: dict.certificate.demoNotice,
          presentedTo: dict.certificate.presentedTo,
          completedCourse: dict.certificate.completedCourse,
          verificationId: dict.certificate.verificationId,
          issuedDate: dict.certificate.issuedDate,
          quizScore: dict.certificate.quizScore,
          instructor: dict.certificate.instructor,
          issuer: dict.certificate.issuer,
          printButton: dict.certificate.printButton,
          copyLink: dict.certificate.copyLink,
          linkCopied: dict.certificate.linkCopied,
          notFoundTitle: dict.certificate.notFoundTitle,
          notFoundDesc: dict.certificate.notFoundDesc,
          dashboard: dict.nav.dashboard,
          catalog: dict.nav.catalog,
        }}
      />
    </SiteShell>
  );
}
