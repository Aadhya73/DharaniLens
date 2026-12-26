
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  FileText,
  FolderKanban,
  Home,
  Map,
  Plus,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

type CreatedCase = {
  id: number;
  caseNumber: string;
  title: string;
  district: string;
  tehsil: string;
  village: string;
  status: string;
};

export default function CreateCasePage() {
  const [form, setForm] = useState({
    title: "",
    district: "",
    tehsil: "",
    village: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdCase, setCreatedCase] = useState<CreatedCase | null>(null);

  function updateField(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCreatedCase(null);
    setLoading(true);

    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to create the case.");
      }

      setCreatedCase(result.case);
      setForm({
        title: "",
        district: "",
        tehsil: "",
        village: "",
        description: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Map size={22} />
          </div>
          <div>
            <h1>DharaniLens</h1>
            <p>LAND RECORD INTELLIGENCE</p>
          </div>
        </div>

        <div className="workspace">
          <span className="workspace-icon">UP</span>
          <div>
            <p>Workspace</p>
            <strong>Uttar Pradesh</strong>
          </div>
          <ChevronDown size={16} />
        </div>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="navigation">
          <Link href="/" className="nav-link">
            <Home size={19} />
            <span>Overview</span>
          </Link>
          <Link href="/create-case" className="nav-link active">
            <FolderKanban size={19} />
            <span>Cases</span>
          </Link>
          <a href="#documents" className="nav-link">
            <FileText size={19} />
            <span>Documents</span>
          </a>
          <a href="#verification" className="nav-link">
            <ShieldCheck size={19} />
            <span>Verification</span>
          </a>
          <a href="#parcel-intelligence" className="nav-link">
            <Map size={19} />
            <span>Parcel intelligence</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <ShieldCheck size={19} />
            </div>
            <strong>Built for reliable records</strong>
            <p>Every verification should be traceable and reviewable.</p>
          </div>
          <div className="profile">
            <div className="avatar">S</div>
            <div className="profile-info">
              <strong>Workspace Admin</strong>
              <span>Administrator</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <Link href="/">Workspace</Link>
            <span>/</span>
            <strong>Create case</strong>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search cases, documents..." />
              <kbd>Ctrl K</kbd>
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-avatar">SA</div>
          </div>
        </header>

        <div className="content">
          <div className="create-case-back">
            <Link href="/">
              <ArrowLeft size={15} />
              Back to overview
            </Link>
          </div>

          <section className="welcome-row">
            <div>
              <p className="eyebrow">CASE MANAGEMENT / NEW ENTRY</p>
              <h2>Create a new case</h2>
              <p className="welcome-description">
                Register a land-record case to begin document review and
                verification.
              </p>
            </div>
          </section>

          {createdCase && (
            <div className="case-success" role="status">
              <div className="case-success-icon">
                <CheckCircle2 size={22} />
              </div>
              <div className="case-success-copy">
                <strong>Case created successfully</strong>
                <p>
                  Your case number is{" "}
                  <b>{createdCase.caseNumber}</b>
                </p>
              </div>
              <Link href={`/cases/${createdCase.id}`}>
                View case <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {error && (
            <div className="case-error" role="alert">
              <XCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          <form className="case-form panel" onSubmit={handleSubmit}>
            <div className="case-form-heading">
              <div className="case-form-heading-icon">
                <FolderKanban size={20} />
              </div>
              <div>
                <h3>Case information</h3>
                <p>Enter the basic details of the land-record case.</p>
              </div>
              <span className="required-note">* Required fields</span>
            </div>

            <div className="case-form-divider" />

            <div className="case-form-grid">
              <label className="case-field case-field-full">
                <span>Case title <b>*</b></span>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="e.g. Land ownership record verification"
                  required
                  maxLength={150}
                />
                <small>Give this case a short, descriptive title.</small>
              </label>

              <label className="case-field">
                <span>District <b>*</b></span>
                <input
                  name="district"
                  value={form.district}
                  onChange={updateField}
                  placeholder="e.g. Lucknow"
                  required
                  maxLength={100}
                />
              </label>

              <label className="case-field">
                <span>Tehsil <b>*</b></span>
                <input
                  name="tehsil"
                  value={form.tehsil}
                  onChange={updateField}
                  placeholder="e.g. Mohanlalganj"
                  required
                  maxLength={100}
                />
              </label>

              <label className="case-field case-field-full">
                <span>Village <b>*</b></span>
                <input
                  name="village"
                  value={form.village}
                  onChange={updateField}
                  placeholder="Enter village name"
                  required
                  maxLength={120}
                />
              </label>

              <label className="case-field case-field-full">
                <span>Description <small>(Optional)</small></span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Add relevant background or notes about this case..."
                  rows={5}
                  maxLength={2000}
                />
                <small>
                  Do not enter sensitive personal information unless it is
                  necessary and you are authorised to process it.
                </small>
              </label>
            </div>

            <div className="case-form-divider" />

            <div className="case-form-footer">
              <p>
                <ShieldCheck size={15} />
                Case records are stored in your local database.
              </p>
              <div className="case-form-actions">
                <Link href="/" className="secondary-button">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  <Plus size={17} />
                  {loading ? "Creating case..." : "Create case"}
                </button>
              </div>
            </div>
          </form>

          <footer className="footer">
            <span>© 2026 DharaniLens</span>
            <span>Land record intelligence · Uttar Pradesh</span>
            <span>Human review required for all verification findings.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
