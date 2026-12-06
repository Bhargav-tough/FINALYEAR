"use client";

import { useState, useEffect, useCallback } from "react";
import AppShell from "../../components/layout/AppShell";

function fmt(n) {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}
function fmtAmt(n) {
  return "₹" + fmt(n);
}
function fmtDate(d) {
  return new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

const RISK_CLASS = { LOW: "badge-green", MEDIUM: "badge-yellow", HIGH: "badge-orange", CRITICAL: "badge-red" };

export default function HistoryPage() {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("");
  const [filterFraud, setFilterFraud] = useState("");
  const [selected, setSelected] = useState(null);

  const LIMIT = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: LIMIT, page });
      if (filterType) params.set("type", filterType);
      if (filterFraud !== "") params.set("fraud", filterFraud);
      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      if (data.success) {
        setTransactions(data.transactions);
        setTotal(data.total);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, filterType, filterFraud]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AppShell>
      <div className="page-header">
        <h1 className="page-title">Transaction History</h1>
        <p className="page-subtitle">All previously simulated transactions stored in MongoDB.</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div>
            <label className="form-label" style={{ marginBottom: 4 }}>Type</label>
            <select
              className="form-select"
              style={{ width: 160 }}
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
            >
              <option value="">All Types</option>
              {["CASH_IN", "CASH_OUT", "DEBIT", "PAYMENT", "TRANSFER"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label" style={{ marginBottom: 4 }}>Result</label>
            <select
              className="form-select"
              style={{ width: 160 }}
              value={filterFraud}
              onChange={(e) => { setFilterFraud(e.target.value); setPage(1); }}
            >
              <option value="">All Results</option>
              <option value="true">Fraud Only</option>
              <option value="false">Legitimate Only</option>
            </select>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 13, color: "var(--text-muted)", alignSelf: "flex-end", paddingBottom: 2 }}>
            {total} transaction{total !== 1 ? "s" : ""} found
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            {[...Array(8)].map((_, i) => (
              <span key={i} className="skeleton" style={{ height: 44, width: "100%", display: "block" }} />
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <>
            <div className="table-wrapper" style={{ borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Sender Balance</th>
                    <th>Result</th>
                    <th>Risk</th>
                    <th>Fraud Prob.</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td className="mono">{tx.transactionId}</td>
                      <td><span className={`type-pill type-${tx.type}`}>{tx.type}</span></td>
                      <td className="amount">{fmtAmt(tx.amount)}</td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        {fmtAmt(tx.oldbalanceOrg)} → {fmtAmt(tx.newbalanceOrig)}
                      </td>
                      <td>
                        <span className={`badge ${tx.isFraud ? "badge-red" : "badge-green"}`}>
                          <span className="badge-dot" />
                          {tx.isFraud ? "Fraud" : "Legitimate"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${RISK_CLASS[tx.riskLevel]}`}>{tx.riskLevel}</span>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>
                        {(tx.fraudProbability * 100).toFixed(2)}%
                      </td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{fmtDate(tx.createdAt)}</td>
                      <td>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelected(tx)}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                gap: 8, padding: "16px 24px", borderTop: "1px solid var(--border-subtle)"
              }}>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </button>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  Page {page} of {totalPages}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-title">No transactions found</div>
            <div className="empty-state-desc">
              {filterType || filterFraud !== ""
                ? "No transactions match the current filters."
                : "Use the Transaction Simulator to analyze transactions."}
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setSelected(null)}
        >
          <div
            className="card"
            style={{ width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>
                <span className="card-icon">{selected.isFraud ? "🚨" : "✅"}</span>
                Transaction Details
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
              <span className={`badge ${selected.isFraud ? "badge-red" : "badge-green"}`}>
                {selected.predictionLabel}
              </span>
              <span className={`badge ${RISK_CLASS[selected.riskLevel]}`}>{selected.riskLevel} RISK</span>
              <span className={`type-pill type-${selected.type}`}>{selected.type}</span>
            </div>

            {[
              ["Transaction ID",    selected.transactionId,                       "mono"],
              ["Amount",            fmtAmt(selected.amount),                      "amount"],
              ["Sender Old Balance",fmtAmt(selected.oldbalanceOrg),               null],
              ["Sender New Balance",fmtAmt(selected.newbalanceOrig),              null],
              ["Receiver Old Bal.", fmtAmt(selected.oldbalanceDest),              null],
              ["Receiver New Bal.", fmtAmt(selected.newbalanceDest),              null],
              ["Step",              selected.step,                                null],
              ["Fraud Probability", `${(selected.fraudProbability * 100).toFixed(4)}%`, null],
              ["Amount Ratio",      selected.amountRatio?.toFixed(6),             null],
              ["Balance Change",    fmt(selected.balanceChange),                  null],
              ["Dest. Change",      fmt(selected.destinationChange),              null],
              ["Analyzed At",       fmtDate(selected.createdAt),                  null],
            ].map(([label, value, cls]) => (
              <div key={label} className="feature-row">
                <span className="feature-name">{label}</span>
                <span className={`feature-value ${cls || ""}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
