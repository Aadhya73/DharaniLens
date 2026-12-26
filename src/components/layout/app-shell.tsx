"use client";

import { useState } from "react";
import Sidebar from "./sidebar";
import Topbar from "./topbar";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="dl-shell">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="dl-main">
        <Topbar onMenuClick={() => setMobileOpen(true)} />

        <main className="dl-page-content">{children}</main>
      </div>
    </div>
  );
}