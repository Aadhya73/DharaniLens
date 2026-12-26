"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  FilePlus2,
  MapPinned,
  ShieldCheck,
  LayoutDashboard,
  Map,
  ChevronDown,
  X,
} from "lucide-react";

type SidebarProps = {
  mobileOpen: boolean;
  onClose: () => void;
};

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Create case",
    href: "/create-case",
    icon: FilePlus2,
  },
  {
    label: "Verification",
    href: "/verification",
    icon: ShieldCheck,
  },
  {
    label: "Parcel intelligence",
    href: "/parcel-intelligence",
    icon: MapPinned,
  },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          className="dl-sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside className={`dl-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="dl-brand">
          <div className="dl-brand-mark">
            <Map size={23} />
          </div>

          <div className="dl-brand-copy">
            <h1>DharaniLens</h1>
            <p>LAND RECORD INTELLIGENCE</p>
          </div>

          <button
            className="dl-mobile-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <button className="dl-workspace-selector">
          <span className="dl-workspace-badge">UP</span>

          <span className="dl-workspace-copy">
            <small>WORKSPACE</small>
            <strong>Uttar Pradesh</strong>
          </span>

          <ChevronDown size={17} />
        </button>

        <div className="dl-nav-section">
          <p className="dl-nav-heading">WORKSPACE</p>

          <nav className="dl-navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(item.href + "/"));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`dl-nav-link ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="dl-sidebar-bottom">
          <div className="dl-sidebar-help">
            <div className="dl-help-icon">
              <Activity size={18} />
            </div>

            <strong>Reliable records. Clear decisions.</strong>

            <p>
              Keep every document, finding and verification step
              traceable.
            </p>
          </div>

          <div className="dl-profile">
            <div className="dl-profile-avatar">SA</div>

            <div className="dl-profile-info">
              <strong>Workspace Admin</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </div>
        </div>
      </aside>
    </>
  );
}