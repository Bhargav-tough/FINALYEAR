"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { href: "/dashboard",    label: "Dashboard",             icon: "⬛" },
  { href: "/simulator",    label: "Transaction Simulator", icon: "🧪" },
  { href: "/history",      label: "Transaction History",   icon: "📋" },
  { href: "/analytics",    label: "Fraud Analytics",       icon: "📊" },
  { href: "/settings",     label: "Settings",              icon: "⚙️"  },
];

export default function Sidebar() {
  const { isAuthenticated, user } = useAuth();
  const pathname = usePathname();

  if (!isAuthenticated) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo-area">
        <h2>BankGuard</h2>
        <p>Fraud Detection Platform</p>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Navigation</div>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href || pathname.startsWith(item.href + "/") ? "active" : ""}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-info">
          <div><strong>{user?.name || "BankGuard User"}</strong></div>
          <div>+91 {user?.phone}</div>
        </div>
      </div>
    </aside>
  );
}
