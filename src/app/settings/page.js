"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";
import { useMLStatus } from "../../hooks/useMLStatus";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { online, checking } = useMLStatus();
  const [copied, setCopied] = useState(false);

  const copy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <AppShell>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">System configuration and account information.</p>
      </div>

      {/* Account */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="settings-section-title">Account</div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Name</div>
            <div className="settings-row-desc">{user?.name || "BankGuard User"}</div>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Mobile Number</div>
            <div className="settings-row-desc" style={{ fontFamily: "var(--font-mono)" }}>+91 {user?.phone}</div>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Session</div>
            <div className="settings-row-desc">Currently logged in</div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => { logout(); router.push("/login"); }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* ML API */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="settings-section-title">ML API Connection</div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Status</div>
            <div className="settings-row-desc">FastAPI prediction server</div>
          </div>
          <span className={`badge ${online ? "badge-green" : "badge-red"}`}>
            <span className="badge-dot" />
            {checking ? "Checking…" : online ? "Online" : "Offline"}
          </span>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Endpoint</div>
            <div className="settings-row-desc" style={{ fontFamily: "var(--font-mono)" }}>http://127.0.0.1:8000</div>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Model File</div>
            <div className="settings-row-desc" style={{ fontFamily: "var(--font-mono)" }}>ml-model/bankguard_fraud_model.pkl</div>
          </div>
        </div>

        {!online && !checking && (
          <div className="alert-banner warning" style={{ marginTop: 16 }}>
            <span className="alert-banner-icon">⚠️</span>
            <div className="alert-banner-body">
              <div className="alert-banner-title">ML API is not running</div>
              <div className="alert-banner-desc">
                Start it from your terminal:
              </div>
              <div style={{
                marginTop: 10, padding: "10px 14px",
                background: "var(--bg-base)", borderRadius: "var(--radius-sm)",
                fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--cyan)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <span>cd ml-model &amp;&amp; uvicorn server:app --reload --port 8000</span>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ marginLeft: 12, flexShrink: 0 }}
                  onClick={() => copy("cd ml-model && uvicorn server:app --reload --port 8000")}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MongoDB */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="settings-section-title">Database</div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Provider</div>
            <div className="settings-row-desc">MongoDB Atlas</div>
          </div>
          <span className="badge badge-green"><span className="badge-dot" />Connected</span>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Collections</div>
            <div className="settings-row-desc">users, transactions</div>
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="card">
        <div className="settings-section-title">Technology Stack</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginTop: 4 }}>
          {[
            ["Frontend",   "Next.js 16",             "var(--blue)"],
            ["Language",   "JavaScript / React 19",  "var(--cyan)"],
            ["Styling",    "Tailwind CSS v4",         "var(--cyan)"],
            ["Database",   "MongoDB + Mongoose",      "var(--green)"],
            ["ML Model",   "Random Forest",           "var(--orange)"],
            ["ML Server",  "Python + FastAPI",        "var(--yellow)"],
            ["Training",   "Scikit-learn 1.9",        "var(--blue)"],
            ["Dataset",    "PaySim (1.27M rows)",     "var(--text-muted)"],
          ].map(([k, v, color]) => (
            <div key={k} style={{
              padding: "12px 14px",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
            }}>
              <div style={{ fontSize: 10.5, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
