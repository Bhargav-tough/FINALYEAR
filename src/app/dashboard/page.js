"use client";

import { useState, useEffect, useCallback } from "react";
import AppShell from "../../components/layout/AppShell";
import { useAuth } from "../../context/AuthContext";

function fmt(n) {
  if (n === undefined || n === null) return "—";
  return new Intl.NumberFormat("en-IN").format(n);
}
function fmtAmt(n) {
  if (n === undefined || n === null) return "—";
  return "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}
function fmtDate(d) {
  return new Date(d).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
}

const TYPE_COLORS = {
  CASH_IN: "#10b981", CASH_OUT: "#ef4444", TRANSFER: "#3b82f6",
  PAYMENT: "#00d4ff", DEBIT: "#f59e0b",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const riskColor = {
    LOW: "var(--green)", MEDIUM: "var(--yellow)",
    HIGH: "var(--orange)", CRITICAL: "var(--red)",
  };

  return (
    <AppShell>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, {user?.name || "Analyst"}. Here's the fraud detection overview.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <span className="stat-icon">🔍</span>
          <div className="stat-label">Total Analyzed</div>
          <div className="stat-value">
            {loading ? <span className="skeleton" style={{ width: 80, height: 32, display: "inline-block" }} /> : fmt(stats?.total ?? 0)}
          </div>
          <div className="stat-sub">Transactions processed by ML model</div>
        </div>

        <div className="stat-card red">
          <span className="stat-icon">🚨</span>
          <div className="stat-label">Fraud Detected</div>
          <div className="stat-value" style={{ color: "var(--red)" }}>
            {loading ? <span className="skeleton" style={{ width: 60, height: 32, display: "inline-block" }} /> : fmt(stats?.fraudCount ?? 0)}
          </div>
          <div className="stat-sub">Flagged by Random Forest model</div>
        </div>

        <div className="stat-card green">
          <span className="stat-icon">✅</span>
          <div className="stat-label">Legitimate</div>
          <div className="stat-value" style={{ color: "var(--green)" }}>
            {loading ? <span className="skeleton" style={{ width: 60, height: 32, display: "inline-block" }} /> : fmt(stats?.legit ?? 0)}
          </div>
          <div className="stat-sub">Cleared transactions</div>
        </div>

        <div className="stat-card cyan">
          <span className="stat-icon">📈</span>
          <div className="stat-label">Fraud Rate</div>
          <div className="stat-value" style={{ color: "var(--cyan)" }}>
            {loading ? <span className="skeleton" style={{ width: 70, height: 32, display: "inline-block" }} /> : `${stats?.rate ?? "0.0"}%`}
          </div>
          <div className="stat-sub">Of all analyzed transactions</div>
        </div>
      </div>

      {!loading && stats?.total === 0 && (
        <div className="alert-banner info" style={{ marginBottom: 24 }}>
          <span className="alert-banner-icon">ℹ️</span>
          <div className="alert-banner-body">
            <div className="alert-banner-title">No transactions yet</div>
            <div className="alert-banner-desc">
              Use the Transaction Simulator to analyze transactions. The dashboard will update automatically.
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Recent Activity */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🕐</span>
            Recent Transaction Activity
          </div>
          {!loading && stats?.recentActivity?.length > 0 ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Result</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentActivity.map((tx) => (
                    <tr key={tx._id}>
                      <td className="mono">{tx.transactionId}</td>
                      <td><span className={`type-pill type-${tx.type}`}>{tx.type}</span></td>
                      <td className="amount">{fmtAmt(tx.amount)}</td>
                      <td>
                        <span className={`badge ${tx.isFraud ? "badge-red" : "badge-green"}`}>
                          <span className="badge-dot" />
                          {tx.isFraud ? "Fraud" : "Legitimate"}
                        </span>
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{fmtDate(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-title">No recent activity</div>
              <div className="empty-state-desc">Transactions you analyze will appear here.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[...Array(5)].map((_, i) => (
                <span key={i} className="skeleton" style={{ height: 36, width: "100%", display: "block" }} />
              ))}
            </div>
          )}
        </div>

        {/* Transaction Type Distribution */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🗂️</span>
            Transaction Type Distribution
          </div>
          {!loading && stats?.typeDist?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {stats.typeDist.map((item) => {
                const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                return (
                  <div key={item._id}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, alignItems: "center" }}>
                      <span className={`type-pill type-${item._id}`}>{item._id}</span>
                      <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {fmt(item.count)} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-bar-wrapper">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: TYPE_COLORS[item._id] || "var(--blue)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">🗂️</div>
              <div className="empty-state-title">No data yet</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[...Array(5)].map((_, i) => (
                <span key={i} className="skeleton" style={{ height: 44, width: "100%", display: "block" }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Fraud Alerts + Risk Distribution */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🚨</span>
            Recent Fraud Alerts
          </div>
          {!loading && stats?.recentFraud?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {stats.recentFraud.map((tx) => (
                <div
                  key={tx._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "12px 14px",
                    background: "rgba(239,68,68,0.05)",
                    border: "1px solid rgba(239,68,68,0.15)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <span style={{ fontSize: 20 }}>🚨</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                      {tx.type} — {fmtAmt(tx.amount)}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
                      {tx.transactionId} · {fmtDate(tx.createdAt)}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className={`badge badge-${tx.riskLevel === "CRITICAL" ? "red" : tx.riskLevel === "HIGH" ? "orange" : "yellow"}`}>
                      {tx.riskLevel}
                    </span>
                    <div style={{ fontSize: 12, color: "var(--red)", fontFamily: "var(--font-mono)", marginTop: 4 }}>
                      {(tx.fraudProbability * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">🛡️</div>
              <div className="empty-state-title">No fraud alerts</div>
              <div className="empty-state-desc">No fraudulent transactions detected yet.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[...Array(4)].map((_, i) => (
                <span key={i} className="skeleton" style={{ height: 60, width: "100%", display: "block" }} />
              ))}
            </div>
          )}
        </div>

        {/* Risk Level Distribution */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">⚡</span>
            Risk Level Distribution
          </div>
          {!loading && stats?.riskDist?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((level) => {
                const item = stats.riskDist.find((r) => r._id === level);
                const count = item?.count ?? 0;
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={level}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: riskColor[level] }}>{level}</span>
                      <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {fmt(count)} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-bar-wrapper">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${pct}%`, background: riskColor[level] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">⚡</div>
              <div className="empty-state-title">No risk data yet</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[...Array(4)].map((_, i) => (
                <span key={i} className="skeleton" style={{ height: 44, width: "100%", display: "block" }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
