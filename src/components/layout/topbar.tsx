"use client";

import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  Search,
} from "lucide-react";

type TopbarProps = {
  onMenuClick: () => void;
};

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/dashboard": "Overview",
  "/create-case": "Create case",
  "/verification": "Verification",
  "/parcel-intelligence": "Parcel intelligence",
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const pathname = usePathname();

  const title =
    pageTitles[pathname] ||
    (pathname.startsWith("/cases/") ? "Case details" : "Workspace");

  return (
    <header className="dl-topbar">
      <div className="dl-topbar-left">
        <button
          className="dl-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="dl-breadcrumb">
          <span>Workspace</span>
          <span className="dl-breadcrumb-separator">/</span>
          <strong>{title}</strong>
        </div>
      </div>

      <div className="dl-topbar-actions">
        <label className="dl-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search cases, documents..."
            aria-label="Search cases and documents"
          />
          <kbd>⌘ K</kbd>
        </label>

        <button
          className="dl-notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span />
        </button>

        <div className="dl-top-avatar">SA</div>
      </div>
    </header>
  );
}