
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { db } from "@/prisma/db";
import DocumentUpload from "./document-upload";

type CasePageProps = {
  params: Promise<{
    caseId: string;
  }>;
};

async function CaseDetails({ params }: CasePageProps) {
  const { caseId } = await params;
  const id = Number(caseId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const cases = await db.orm.Case.all();
  const landCase = cases.find((item) => item.id === id);

  if (!landCase) {
    notFound();
  }

  const documents = await db.orm.Document.all();

  const caseDocuments = documents.filter(
    (document) => document.caseId === id
  );

  const status = landCase.status || "PENDING";

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-violet-700"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        {/* Case heading */}
        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-start">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-700">
              <span className="rounded-md bg-violet-100 px-3 py-1">
                {landCase.caseNumber}
              </span>

              <span className="rounded-md bg-amber-100 px-3 py-1 text-amber-700">
                {status}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#20243a]">
              {landCase.title}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
              {landCase.description ||
                "No case description has been added."}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
            <ShieldCheck className="text-violet-600" size={19} />
            DharaniLens Workspace
          </div>
        </section>

        {/* Overview cards */}
        <section className="mb-8 grid gap-4 md:grid-cols-3">

          <OverviewCard
            icon={<MapPin size={20} />}
            label="Land Location"
            value={landCase.village}
            detail={`${landCase.tehsil}, ${landCase.district}`}
          />

          <OverviewCard
            icon={<FileText size={20} />}
            label="Documents"
            value={String(caseDocuments.length)}
            detail="Documents linked to this case"
          />

          <OverviewCard
            icon={<ShieldCheck size={20} />}
            label="Verification"
            value="Not started"
            detail="Awaiting document processing"
          />

        </section>

        {/* Main content */}
        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">

          {/* Documents section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#20243a]">
                  Case Documents
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Upload and manage land-related documents.
                </p>
              </div>

              <FileText className="text-violet-600" size={23} />
            </div>

            {/* Interactive upload component */}
            <DocumentUpload caseId={id} />

            {/* Uploaded documents */}
            <div className="mt-8">

              <h3 className="mb-4 text-sm font-semibold text-gray-700">
                Uploaded documents ({caseDocuments.length})
              </h3>

              {caseDocuments.length === 0 ? (

                <div className="rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center">
                  <FileText
                    size={32}
                    className="mx-auto mb-3 text-gray-400"
                  />

                  <p className="text-sm font-medium text-gray-600">
                    No documents uploaded yet
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Uploaded Khatauni, Khasra and registry files will appear here.
                  </p>
                </div>

              ) : (

                <div className="space-y-3">
                  {caseDocuments.map((document) => (

                    <div
                      key={document.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">

                        <div className="rounded-lg bg-violet-50 p-3 text-violet-600">
                          <FileText size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {document.fileName}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {document.documentType} · {document.ocrStatus}
                          </p>
                        </div>

                      </div>

                      <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        #{document.id}
                      </span>

                    </div>

                  ))}
                </div>

              )}

            </div>
          </div>

          {/* Case information sidebar */}
          <aside className="space-y-6">

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">
                <UserRound className="text-violet-600" size={21} />

                <h2 className="font-bold text-[#20243a]">
                  Case Information
                </h2>
              </div>

              <InfoRow
                label="Case Number"
                value={landCase.caseNumber}
              />

              <InfoRow
                label="District"
                value={landCase.district}
              />

              <InfoRow
                label="Tehsil"
                value={landCase.tehsil}
              />

              <InfoRow
                label="Village"
                value={landCase.village}
              />

              <InfoRow
                label="Status"
                value={status}
              />

            </div>

            {/* Verification information */}
            <div className="rounded-2xl border border-violet-100 bg-violet-50 p-6">

              <div className="mb-3 flex items-center gap-2 text-violet-700">
                <ShieldCheck size={21} />

                <h3 className="font-bold">
                  Verification workflow
                </h3>
              </div>

              <p className="text-sm leading-6 text-gray-600">
                Documents will be processed and their extracted information
                checked against available parcel records. Final decisions
                require human review.
              </p>

            </div>

          </aside>
        </section>
      </div>
    </main>
  );
}

/* Overview card component */
function OverviewCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center gap-3 text-violet-600">
        {icon}

        <span className="text-sm font-medium text-gray-500">
          {label}
        </span>
      </div>

      <p className="text-2xl font-bold text-[#20243a]">
        {value}
      </p>

      <p className="mt-1 text-sm text-gray-500">
        {detail}
      </p>

    </div>
  );
}

/* Information row component */
function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-100 py-3 last:border-0">

      <span className="text-sm text-gray-500">
        {label}
      </span>

      <span className="text-right text-sm font-medium text-gray-800">
        {value}
      </span>

    </div>
  );
}

/* Main page */
export default async function CaseDetailsPage({
  params,
}: CasePageProps) {
  return <CaseDetails params={params} />;
}
