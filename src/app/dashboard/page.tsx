
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  FileCheck2,
  FileText,
  FolderOpen,
  MapPinned,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";

import AppShell from "@/components/layout/app-shell";
import { db } from "@/prisma/db";

// This page reads live SQLite data at request time.
export const instant = false;

function formatDate(value: Date | string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  const normalized = status.toUpperCase();

  if (["VERIFIED", "APPROVED", "COMPLETED"].includes(normalized)) {
    return "dl-status dl-status-success";
  }

  if (["DISCREPANCY", "REJECTED", "FLAGGED"].includes(normalized)) {
    return "dl-status dl-status-danger";
  }

  if (["PROCESSING", "IN_PROGRESS"].includes(normalized)) {
    return "dl-status dl-status-processing";
  }

  return "dl-status dl-status-pending";
}

function getOcrStyle(status: string) {
  const normalized = status.toUpperCase();

  if (["COMPLETED", "SUCCESS", "DONE"].includes(normalized)) {
    return "dl-ocr-completed";
  }

  if (["PROCESSING", "IN_PROGRESS"].includes(normalized)) {
    return "dl-ocr-processing";
  }

  if (["FAILED", "ERROR"].includes(normalized)) {
    return "dl-ocr-failed";
  }

  return "dl-ocr-pending";
}

function getDocumentLabel(type: string) {
  const labels: Record<string, string> = {
    KHATAUNI: "Khatauni",
    KHASRA: "Khasra",
    REGISTRY: "Registry",
    MUTATION: "Mutation",
    BHUNAKSHA: "Bhu-Naksha",
    OTHER: "Other document",
  };

  return labels[type.toUpperCase()] || type;
}

// Database-backed dashboard content.
async function DashboardContent() {
  // Prevent database ORM's internal crypto.randomUUID()
  // from executing during static prerendering.
  await io();

  const [cases, documents, auditLogs] = await Promise.all([
    db.orm.Case.all(),
    db.orm.Document.all(),
    db.orm.AuditLog.all(),
  ]);

  const totalCases = cases.length;

  const verifiedCases = cases.filter((item) =>
    ["VERIFIED", "APPROVED", "COMPLETED"].includes(
      (item.status || "").toUpperCase()
    )
  ).length;

  const discrepancyCases = cases.filter((item) =>
    ["DISCREPANCY", "REJECTED", "FLAGGED"].includes(
      (item.status || "").toUpperCase()
    )
  ).length;

  const pendingCases = cases.filter(
    (item) =>
      ![
        "VERIFIED",
        "APPROVED",
        "COMPLETED",
        "DISCREPANCY",
        "REJECTED",
        "FLAGGED",
      ].includes((item.status || "").toUpperCase())
  ).length;

  const recentCases = [...cases]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const recentDocuments = [...documents]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  const recentActivity = [...auditLogs]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  return (
    <AppShell>
      <div className="dl-dashboard">

        {/* Page heading */}
        <section className="dl-dashboard-heading">
          <div>
            <div className="dl-eyebrow">
              <span className="dl-live-dot" />
              LAND RECORD INTELLIGENCE
            </div>

            <h1>Workspace overview</h1>

            <p>
              Monitor land-record cases, documents and verification
              progress across Uttar Pradesh.
            </p>
          </div>

          <Link href="/create-case" className="dl-primary-button">
            <Plus size={18} />
            Create new case
          </Link>
        </section>

        {/* Statistics */}
        <section className="dl-stats-grid">
          <StatCard
            label="Total cases"
            value={totalCases}
            description="All registered cases"
            icon={<FolderOpen size={21} />}
            color="blue"
          />

          <StatCard
            label="Verified cases"
            value={verifiedCases}
            description="Successfully verified"
            icon={<ShieldCheck size={21} />}
            color="green"
          />

          <StatCard
            label="Under review"
            value={pendingCases}
            description="Awaiting verification"
            icon={<Clock3 size={21} />}
            color="amber"
          />

          <StatCard
            label="Discrepancies"
            value={discrepancyCases}
            description="Require attention"
            icon={<ShieldAlert size={21} />}
            color="red"
          />
        </section>

        {/* Main dashboard grid */}
        <section className="dl-dashboard-grid">

          {/* Recent cases */}
          <div className="dl-dashboard-panel dl-cases-panel">
            <div className="dl-panel-heading">
              <div>
                <h2>Recent cases</h2>
                <p>Your latest registered land-record cases</p>
              </div>

              <Link href="/create-case" className="dl-text-link">
                New case <ArrowRight size={15} />
              </Link>
            </div>

            {recentCases.length === 0 ? (
              <div className="dl-empty-state">
                <FolderOpen size={30} />
                <strong>No cases registered yet</strong>
                <p>Create your first case to get started.</p>

                <Link href="/create-case" className="dl-primary-button">
                  <Plus size={16} />
                  Create first case
                </Link>
              </div>
            ) : (
              <div className="dl-table-wrap">
                <table className="dl-cases-table">
                  <thead>
                    <tr>
                      <th>CASE</th>
                      <th>LOCATION</th>
                      <th>STATUS</th>
                      <th>CREATED</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentCases.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Link
                            href={`/cases/${item.id}`}
                            className="dl-case-number"
                          >
                            {item.caseNumber}
                          </Link>

                          <span className="dl-case-title">
                            {item.title}
                          </span>
                        </td>

                        <td>
                          <span className="dl-location">
                            <MapPinned size={14} />
                            {item.village}
                          </span>

                          <span className="dl-district">
                            {item.tehsil}, {item.district}
                          </span>
                        </td>

                        <td>
                          <span
                            className={getStatusStyle(
                              item.status || "PENDING"
                            )}
                          >
                            {item.status || "PENDING"}
                          </span>
                        </td>

                        <td className="dl-date-cell">
                          {formatDate(item.createdAt)}
                        </td>

                        <td>
                          <Link
                            href={`/cases/${item.id}`}
                            className="dl-row-action"
                            aria-label={`Open ${item.caseNumber}`}
                          >
                            <ArrowUpRight size={17} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <aside className="dl-dashboard-panel dl-quick-panel">
            <div className="dl-panel-heading">
              <div>
                <h2>Quick actions</h2>
                <p>Continue your workflow</p>
              </div>
            </div>

            <div className="dl-quick-actions">
              <Link href="/create-case" className="dl-quick-action">
                <span className="dl-quick-icon blue">
                  <Plus size={19} />
                </span>

                <span>
                  <strong>Create a case</strong>
                  <small>Register a new land-record case</small>
                </span>

                <ArrowRight size={17} />
              </Link>

              <Link href="/verification" className="dl-quick-action">
                <span className="dl-quick-icon green">
                  <ShieldCheck size={19} />
                </span>

                <span>
                  <strong>Verification centre</strong>
                  <small>Review document verification</small>
                </span>

                <ArrowRight size={17} />
              </Link>

              <Link
                href="/parcel-intelligence"
                className="dl-quick-action"
              >
                <span className="dl-quick-icon purple">
                  <MapPinned size={19} />
                </span>

                <span>
                  <strong>Parcel intelligence</strong>
                  <small>Explore land parcel information</small>
                </span>

                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="dl-workflow-note">
              <div className="dl-note-icon">
                <ShieldCheck size={18} />
              </div>

              <div>
                <strong>Human-reviewed verification</strong>
                <p>
                  Extracted information is checked against available
                  records. Final decisions require human review.
                </p>
              </div>
            </div>
          </aside>
        </section>

        {/* Bottom dashboard section */}
        <section className="dl-dashboard-bottom">

          {/* Recent documents */}
          <div className="dl-dashboard-panel">
            <div className="dl-panel-heading">
              <div>
                <h2>Recent documents</h2>
                <p>Recently uploaded files</p>
              </div>

              <FileText size={20} className="dl-panel-icon" />
            </div>

            {recentDocuments.length === 0 ? (
              <div className="dl-compact-empty">
                <Upload size={22} />
                <span>No documents uploaded yet.</span>
              </div>
            ) : (
              <div className="dl-document-list">
                {recentDocuments.map((document) => {
                  const type = (
                    document.documentType || "OTHER"
                  ).toUpperCase();

                  const ocr = (
                    document.ocrStatus || "PENDING"
                  ).toUpperCase();

                  return (
                    <Link
                      href={`/cases/${document.caseId}`}
                      key={document.id}
                      className="dl-document-item"
                    >
                      <span className="dl-document-icon">
                        <FileCheck2 size={20} />
                      </span>

                      <span className="dl-document-copy">
                        <strong>{document.fileName}</strong>

                        <span className="dl-document-meta">
                          <span className="dl-document-type">
                            {getDocumentLabel(type)}
                          </span>

                          <span className="dl-document-separator">
                            ·
                          </span>

                          <span className="dl-document-date">
                            {formatDate(document.createdAt)}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`dl-ocr-status ${getOcrStyle(ocr)}`}
                      >
                        <span className="dl-ocr-dot" />
                        {ocr.replaceAll("_", " ")}
                      </span>

                      <span className="dl-document-open">
                        <ArrowUpRight size={17} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent activity */}
          <div className="dl-dashboard-panel">
            <div className="dl-panel-heading">
              <div>
                <h2>Recent activity</h2>
                <p>Latest recorded workflow events</p>
              </div>

              <Clock3 size={20} className="dl-panel-icon" />
            </div>

            {recentActivity.length === 0 ? (
              <div className="dl-compact-empty">
                <Clock3 size={22} />
                <span>No activity recorded yet.</span>
              </div>
            ) : (
              <div className="dl-activity-list">
                {recentActivity.map((activity) => (
                  <div className="dl-activity-item" key={activity.id}>
                    <span className="dl-activity-dot" />

                    <div>
                      <strong>{activity.action}</strong>

                      <p>
                        {activity.details || "Workflow event recorded."}
                      </p>

                      <small>{formatDate(activity.createdAt)}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer className="dl-dashboard-footer">
          <span>DharaniLens · Land Record Intelligence</span>
          <span>Uttar Pradesh workspace</span>
        </footer>
      </div>
    </AppShell>
  );
}

// Loading fallback for the request-time dashboard.
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="dl-dashboard">
            <section className="dl-dashboard-heading">
              <div>
                <div className="dl-eyebrow">
                  LAND RECORD INTELLIGENCE
                </div>
                <h1>Workspace overview</h1>
                <p>Loading your latest dashboard information...</p>
              </div>
            </section>
          </div>
        </AppShell>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
  color,
}: {
  label: string;
  value: number;
  description: string;
  icon: ReactNode;
  color: "blue" | "green" | "amber" | "red";
}) {
  return (
    <div className="dl-stat-card">
      <div className="dl-stat-top">
        <span>{label}</span>
        <span className={`dl-stat-icon ${color}`}>{icon}</span>
      </div>

      <strong className="dl-stat-value">{value}</strong>

      <div className="dl-stat-description">
        {color === "green" ? (
          <ArrowUpRight size={14} />
        ) : color === "red" ? (
          <ArrowDownRight size={14} />
        ) : null}

        <span>{description}</span>
      </div>
    </div>
  );
}
