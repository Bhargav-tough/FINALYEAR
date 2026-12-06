"use client";

import { useState, useEffect } from "react";
import AppShell from "../../components/layout/AppShell";

function fmt(n) {
  return new Intl.NumberFormat("en-IN").format(n ?? 0);
}

const RISK_COLOR = { LOW: "var(--green)", MEDIUM: "var(--yellow)", HIGH: "var(--orange)", CRITICAL: "var(--red)" };
const TYPE_COLOR = { CASH_IN: "#10b981", CASH_OUT: "#ef4444", TRANSFER: "#3b82f6", PAYMENT: "#00d4ff", DEBIT: "#f59e0b" };

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.stats); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const s = stats;

  return (
    <AppShell>
      <div className="page-header">
        <h1 className="page-title">Fraud Analytics</h1>
        <p className="page-subtitle">
          Model performance insights and transaction pattern analysis.
        </p>
      </div>

      {/* Top metrics */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: "Total Analyzed", value: loading ? "…" : fmt(s?.total), icon: "🔍", color: "blue" },
          { label: "Fraud Count",    value: loading ? "…" : fmt(s?.fraudCount), icon: "🚨", color: "red" },
          { label: "Legitimate",     value: loading ? "…" : fmt(s?.legit),       icon: "✅", color: "green" },
          { label: "Fraud Rate",     value: loading ? "…" : `${s?.rate ?? "0.0"}%`, icon: "📈", color: "cyan" },
        ].map((m) => (
          <div key={m.label} className={`stat-card ${m.color}`}>
            <span className="stat-icon">{m.icon}</span>
            <div className="stat-label">{m.label}</div>
            <div className="stat-value">{m.value}</div>
          </div>
        ))}
      </div>

      {/* Model info banner */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-title">
          <span className="card-icon">🤖</span>
          Model Information
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
          {[
            ["Algorithm",     "Random Forest"],
            ["Training Data", "PaySim Dataset"],
            ["Trees",         "30 Estimators"],
            ["Precision",     "1.0000"],
            ["Recall",        "0.9976"],
            ["ROC-AUC",       "0.9988"],
            ["PR-AUC",        "0.9976"],
            ["Threshold",     "0.50"],
          ].map(([k, v]) => (
            <div key={k} style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              padding: "14px 16px",
            }}>
              <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="analytics-grid">
        {/* Fraud vs Legitimate */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🥧</span>
            Fraud vs Legitimate
          </div>
          {!loading && s?.total > 0 ? (
            <>
              <div style={{ marginBottom: 24 }}>
                {[
                  { label: "Legitimate", count: s.legit, pct: s.total > 0 ? ((s.legit / s.total) * 100).toFixed(1) : 0, color: "var(--green)" },
                  { label: "Fraudulent", count: s.fraudCount, pct: s.total > 0 ? ((s.fraudCount / s.total) * 100).toFixed(1) : 0, color: "var(--red)" },
                ].map((item) => (
                  <div key={item.label} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: item.color }}>{item.label}</span>
                      <span style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {fmt(item.count)} ({item.pct}%)
                      </span>
                    </div>
                    <div className="progress-bar-wrapper" style={{ height: 12 }}>
                      <div style={{ height: "100%", width: `${item.pct}%`, background: item.color, borderRadius: 6, transition: "width 0.6s" }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Visual donut approximation */}
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 20, padding: "12px 0" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "var(--green)", fontFamily: "var(--font-mono)" }}>
                    {s.total > 0 ? ((s.legit / s.total) * 100).toFixed(1) : 0}%
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Legitimate</div>
                </div>
                <div style={{ width: 1, height: 48, background: "var(--border-subtle)" }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "var(--red)", fontFamily: "var(--font-mono)" }}>
                    {s.rate}%
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Fraudulent</div>
                </div>
              </div>
            </>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-title">No data yet</div>
            </div>
          ) : (
            <span className="skeleton" style={{ height: 160, width: "100%", display: "block" }} />
          )}
        </div>

        {/* Transaction type breakdown */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🗂️</span>
            Type × Fraud Breakdown
          </div>
          {!loading && s?.typeDist?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {s.typeDist.map((item) => {
                const fraudRate = item.count > 0 ? ((item.fraudCount / item.count) * 100).toFixed(1) : 0;
                return (
                  <div key={item._id} style={{
                    padding: "14px 16px",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <span className={`type-pill type-${item._id}`}>{item._id}</span>
                      <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {fmt(item.count)} total
                      </span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>Legitimate</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--green)", fontFamily: "var(--font-mono)" }}>
                          {fmt(item.count - item.fraudCount)}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>Fraud ({fraudRate}%)</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--red)", fontFamily: "var(--font-mono)" }}>
                          {fmt(item.fraudCount)}
                        </div>
                      </div>
                    </div>
                    {item.fraudCount > 0 && (
                      <div style={{ marginTop: 8 }}>
                        <div className="progress-bar-wrapper" style={{ height: 6 }}>
                          <div style={{
                            height: "100%", width: `${fraudRate}%`,
                            background: "var(--red)", borderRadius: 3, transition: "width 0.6s"
                          }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : !loading ? (
            <div className="empty-state" style={{ padding: "32px 0" }}>
              <div className="empty-state-icon">🗂️</div>
              <div className="empty-state-title">No type data yet</div>
            </div>
          ) : (
            <span className="skeleton" style={{ height: 200, width: "100%", display: "block" }} />
          )}
        </div>

        {/* Risk level breakdown */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">⚡</span>
            Risk Level Breakdown
          </div>
          {!loading && s?.riskDist?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map((level) => {
                const item = s.riskDist.find((r) => r._id === level);
                const count = item?.count ?? 0;
                const pct = s.total > 0 ? ((count / s.total) * 100).toFixed(1) : 0;
                return (
                  <div key={level}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: RISK_COLOR[level], flexShrink: 0 }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: RISK_COLOR[level] }}>{level}</span>
                      </div>
                      <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {fmt(count)} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-bar-wrapper">
                      <div style={{ height: "100%", width: `${pct}%`, background: RISK_COLOR[level], borderRadius: 4, transition: "width 0.6s" }} />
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
            <span className="skeleton" style={{ height: 160, width: "100%", display: "block" }} />
          )}
        </div>

        {/* Feature Engineering reference */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🔬</span>
            Feature Engineering Reference
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              {
                name: "amount_ratio",
                formula: "amount ÷ (oldbalanceOrg + 1)",
                desc: "High ratio (> 0.95) in TRANSFER/CASH_OUT is the strongest fraud predictor.",
                color: "var(--red)",
              },
              {
                name: "balance_change",
                formula: "oldbalanceOrg − newbalanceOrig",
                desc: "Measures actual balance depletion of the sender. Full depletion is suspicious.",
                color: "var(--orange)",
              },
              {
                name: "destination_change",
                formula: "newbalanceDest − oldbalanceDest",
                desc: "Measures balance gain on the receiver. Zero gain despite transfer is a red flag.",
                color: "var(--yellow)",
              },
            ].map((f) => (
              <div key={f.name} style={{
                padding: "14px 16px",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-md)",
                borderLeft: `3px solid ${f.color}`,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{f.name}</div>
                <div style={{ fontSize: 12, color: f.color, fontFamily: "var(--font-mono)", margin: "4px 0" }}>{f.formula}</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
