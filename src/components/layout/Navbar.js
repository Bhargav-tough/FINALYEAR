"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useMLStatus } from "../../hooks/useMLStatus";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const { online } = useMLStatus();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="navbar">
      <Link href="/dashboard" className="navbar-brand">
        <span className="navbar-logo">BG</span>
        <span>BankGuard</span>
      </Link>

      <div className="navbar-actions">
        {isAuthenticated && (
          <div className={`ml-status-badge ${online ? "online" : "offline"}`}>
            <span className={`ml-dot ${online ? "pulse" : ""}`} />
            ML API {online ? "Online" : "Offline"}
          </div>
        )}

        {isAuthenticated ? (
          <>
            <span className="navbar-user">
              {user?.name || `+91 ${user?.phone}`}
            </span>
            <button onClick={handleLogout} className="navbar-logout">
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="navbar-login">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
