
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileCheck2,
  FileText,
  FolderKanban,
  Home,
  Map,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: Home, active: true },
  { label: "Cases", icon: FolderKanban },
  { label: "Documents", icon: FileText },
  { label: "Verification", icon: ShieldCheck },
  { label: "Parcel intelligence", icon: Map },
];

const cases = [
  {
    id: "DL-2026-001",
    owner: "Rajesh Kumar",
    village: "Bakshi Ka Talab",
    document: "Sale deed",
    status: "Verified",
    color: "green",
  },
  {
    id: "DL-2026-002",
    owner: "Priya Sharma",
    village: "Mohanlalganj",
    document: "Khatauni",
    status: "Under review",
    color: "blue",
  },
  {
    id: "DL-2026-003",
    owner: "Amit Verma",
    village: "Malihabad",
    document: "Mutation",
    status: "Discrepancy",
    color: "red",
  },
  {
    id: "DL-2026-004",
    owner: "Sunita Devi",
    village: "Sarojini Nagar",
    document: "Sale deed",
    status: "Processing",
    color: "amber",
  },
];

const activities = [
  {
    icon: Upload,
    title: "Document uploaded",
    detail: "Sale deed added to DL-2026-004",
    time: "12 minutes ago",
    color: "blue",
  },
  {
    icon: CheckCircle2,
    title: "Verification completed",
    detail: "DL-2026-001 passed all checks",
    time: "48 minutes ago",
    color: "green",
  },
  {
    icon: CircleAlert,
    title: "Discrepancy detected",
    detail: "Area mismatch in DL-2026-003",
    time: "2 hours ago",
    color: "red",
  },
];

function StatusBadge({ status, color }: { status: string; color: string }) {
  return (
    <span className={`status-badge ${color}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export default function Dashboard() {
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
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <a
                href={item.active ? "/" : `#${item.label.toLowerCase().replaceAll(" ", "-")}`}
                key={item.label}
                className={`nav-link ${item.active ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.label === "Cases" && (
                  <span className="nav-count">12</span>
                )}
              </a>
            );
          })}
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
            <span>Workspace</span>
            <span>/</span>
            <strong>Overview</strong>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search cases, documents..." />
              <kbd>⌘ K</kbd>
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-avatar">SA</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">WEDNESDAY, 24 DECEMBER 2026</p>
              <h2>Good evening, Admin <span>✦</span></h2>
              <p className="welcome-description">
                Here&apos;s what&apos;s happening with your land-record cases.
              </p>
            </div>
            <a className="primary-button" href="#create-case">
              <Plus size={18} />
              Create new case
            </a>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-top">
                <span>Total cases</span>
                <span className="stat-icon purple"><FolderKanban size={19} /></span>
              </div>
              <strong>128</strong>
              <div className="stat-foot">
                <span className="trend positive"><ArrowUpRight size={15} /> 12.5%</span>
                <span>vs. last month</span>
              </div>
            </article>

            <article className="stat-card">
              <div className="stat-top">
                <span>Verified records</span>
                <span className="stat-icon green"><FileCheck2 size={19} /></span>
              </div>
              <strong>86</strong>
              <div className="stat-foot">
                <span className="trend positive"><ArrowUpRight size={15} /> 8.2%</span>
                <span>vs. last month</span>
              </div>
            </article>

            <article className="stat-card">
              <div className="stat-top">
                <span>Under review</span>
                <span className="stat-icon blue"><Clock3 size={19} /></span>
              </div>
              <strong>29</strong>
              <div className="stat-foot">
                <span className="trend neutral">Active</span>
                <span>awaiting review</span>
              </div>
            </article>

            <article className="stat-card">
              <div className="stat-top">
                <span>Discrepancies</span>
                <span className="stat-icon red"><CircleAlert size={19} /></span>
              </div>
              <strong>13</strong>
              <div className="stat-foot">
                <span className="trend negative"><ArrowDownRight size={15} /> 3.1%</span>
                <span>vs. last month</span>
              </div>
            </article>
          </section>

          <section className="dashboard-grid">
            <article className="panel cases-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent cases</h3>
                  <p>Track your latest land-record verification cases.</p>
                </div>
                <a href="#all-cases" className="text-link">
                  View all <ArrowRight size={15} />
                </a>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>CASE ID</th>
                      <th>OWNER / APPLICANT</th>
                      <th>VILLAGE</th>
                      <th>DOCUMENT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cases.map((item) => (
                      <tr key={item.id}>
                        <td className="case-id">{item.id}</td>
                        <td className="owner-name">{item.owner}</td>
                        <td>{item.village}</td>
                        <td>{item.document}</td>
                        <td><StatusBadge status={item.status} color={item.color} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent activity</h3>
                  <p>Latest updates across your workspace.</p>
                </div>
                <Activity size={19} className="muted-icon" />
              </div>

              <div className="activity-list">
                {activities.map((activity) => {
                  const Icon = activity.icon;
                  return (
                    <div className="activity-item" key={activity.title}>
                      <div className={`activity-icon ${activity.color}`}>
                        <Icon size={17} />
                      </div>
                      <div className="activity-copy">
                        <strong>{activity.title}</strong>
                        <p>{activity.detail}</p>
                        <span>{activity.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <a href="#activity" className="activity-link">
                View activity log <ArrowRight size={15} />
              </a>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel quick-panel">
              <div className="panel-heading">
                <div>
                  <h3>Quick actions</h3>
                  <p>Get started with your next task.</p>
                </div>
              </div>
              <div className="quick-actions">
                <a href="#create-case" className="quick-action">
                  <span className="quick-icon purple"><Plus size={20} /></span>
                  <span><strong>Create a case</strong><small>Start a new verification</small></span>
                  <ArrowRight size={16} />
                </a>
                <a href="#upload-document" className="quick-action">
                  <span className="quick-icon blue"><Upload size={20} /></span>
                  <span><strong>Upload document</strong><small>Add a land-record file</small></span>
                  <ArrowRight size={16} />
                </a>
                <a href="#manage-users" className="quick-action">
                  <span className="quick-icon green"><Users size={20} /></span>
                  <span><strong>Manage workspace</strong><small>Review team access</small></span>
                  <ArrowRight size={16} />
                </a>
              </div>
            </article>

            <article className="insight-card">
              <div className="insight-top">
                <span className="insight-label"><ShieldCheck size={15} /> VERIFICATION INSIGHT</span>
                <span className="insight-spark">✦</span>
              </div>
              <h3>Make every record count.</h3>
              <p>
                Compare registry, mutation and Khatauni details to identify
                inconsistencies before a case moves forward.
              </p>
              <a href="#verification">
                Explore verification <ArrowRight size={16} />
              </a>
              <div className="insight-decoration"><ShieldCheck size={100} /></div>
            </article>
          </section>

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
