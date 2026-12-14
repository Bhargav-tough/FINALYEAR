"use client";

import { useState } from "react";
import AppShell from "../../components/layout/AppShell";

const TYPES = ["CASH_IN", "CASH_OUT", "DEBIT", "PAYMENT", "TRANSFER"];

const PRESETS = [
  {
    label: "Normal Payment",
    data: { type: "PAYMENT", step: 1, amount: 9839.64, oldbalanceOrg: 170136, newbalanceOrig: 160296.36, oldbalanceDest: 0, newbalanceDest: 0 },
  },
  {
    label: "Suspicious Transfer",
    data: { type: "TRANSFER", step: 1, amount: 181, oldbalanceOrg: 181, newbalanceOrig: 0, oldbalanceDest: 0, newbalanceDest: 0 },
  },
  {
    label: "Suspicious Cash-Out",
    data: { type: "CASH_OUT", step: 1, amount: 181, oldbalanceOrg: 181, newbalanceOrig: 0, oldbalanceDest: 21182, newbalanceDest: 0 },
  },
  {
    label: "Large Cash-In",
    data: { type: "CASH_IN", step: 5, amount: 50000, oldbalanceOrg: 1000, newbalanceOrig: 51000, oldbalanceDest: 20000, newbalanceDest: 70000 },
  },
];

const RISK_LABEL = { LOW: "Low Risk", MEDIUM: "Medium Risk", HIGH: "High Risk", CRITICAL: "Critical Risk" };
const RISK_CLASS = { LOW: "badge-green", MEDIUM: "badge-yellow", HIGH: "badge-orange", CRITICAL: "badge-red" };
const RISK_COLOR = { LOW: "var(--green)", MEDIUM: "var(--yellow)", HIGH: "var(--orange)", CRITICAL: "var(--red)" };

function probBarClass(prob) {
  if (prob < 0.25) return "progress-green";
  if (prob < 0.50) return "progress-yellow";
  if (prob < 0.75) return "progress-orange";
  return "progress-red";
}

function fmt(n) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

const DEFAULT = {
  type: "PAYMENT",
  step: 1,
  amount: "",
  oldbalanceOrg: "",
  newbalanceOrig: "",
  oldbalanceDest: "",
  newbalanceDest: "",
};

export default function SimulatorPage() {
  const [form, setForm] = useState(DEFAULT);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const applyPreset = (preset) => {
    setForm({ ...preset.data });
    setResult(null);
    setError("");
    setSaved(false);
  };

  const validate = () => {
    const showReceiverBalances = !["CASH_IN", "CASH_OUT", "DEBIT"].includes(form.type);
    const fields = showReceiverBalances
      ? ["amount", "oldbalanceOrg", "newbalanceOrig", "oldbalanceDest", "newbalanceDest"]
      : ["amount", "oldbalanceOrg", "newbalanceOrig"];
    for (const f of fields) {
      if (form[f] === "" || form[f] === null || isNaN(Number(form[f]))) {
        return `Please enter a valid number for ${f}.`;
      }
      if (Number(form[f]) < 0) {
        return `${f} cannot be negative.`;
      }
    }
    if (!form.step || Number(form.step) < 1) return "Step must be ≥ 1.";
    return null;
  };

  const analyze = async () => {
    setError("");
    setResult(null);
    setSaved(false);

    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    try {
      const payload = {
        type: form.type,
        step: Number(form.step),
        amount: Number(form.amount),
        oldbalanceOrg: Number(form.oldbalanceOrg),
        newbalanceOrig: Number(form.newbalanceOrig),
        oldbalanceDest: Number(form.oldbalanceDest || 0),
        newbalanceDest: Number(form.newbalanceDest || 0),
      };

      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.message || "Prediction failed.");
        return;
      }

      setResult({ ...data, payload });

      // Save to MongoDB
      const saveRes = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          isFraud: data.is_fraud,
          fraudProbability: data.fraud_probability,
          riskLevel: data.risk_level,
          predictionLabel: data.prediction_label,
          balanceChange: data.engineered_features?.balance_change,
          destinationChange: data.engineered_features?.destination_change,
          amountRatio: data.engineered_features?.amount_ratio,
        }),
      });
      if (saveRes.ok) setSaved(true);
    } catch (e) {
      setError("Network error. Is the ML API running?");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(DEFAULT);
    setResult(null);
    setError("");
    setSaved(false);
  };

  return (
    <AppShell>
      <div className="page-header">
        <h1 className="page-title">Transaction Simulator</h1>
        <p className="page-subtitle">
          Enter transaction details and let the trained Random Forest model determine fraud probability.
        </p>
      </div>

      {/* Quick presets */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center", marginRight: 4 }}>
          Quick Load:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            className="btn btn-outline btn-sm"
            onClick={() => applyPreset(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="simulator-layout">
        {/* Input Form */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">🧪</span>
            Transaction Details
          </div>

          <div className="form-group">
            <label className="form-label">Transaction Type</label>
            <select
              className="form-select"
              value={form.type}
              onChange={(e) => setField("type", e.target.value)}
            >
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Transaction Step</label>
              <input
                className="form-input"
                type="number"
                min={1}
                value={form.step}
                onChange={(e) => setField("step", e.target.value)}
                placeholder="e.g. 1"
              />
              <div className="form-hint">Hour of simulation (≥ 1)</div>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                value={form.amount}
                onChange={(e) => setField("amount", e.target.value)}
                placeholder="e.g. 9839.64"
              />
            </div>
          </div>

          <div style={{ marginBottom: 6, fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Sender Balances
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Old Balance (Before)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                value={form.oldbalanceOrg}
                onChange={(e) => setField("oldbalanceOrg", e.target.value)}
                placeholder="e.g. 170136"
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Balance (After)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                value={form.newbalanceOrig}
                onChange={(e) => setField("newbalanceOrig", e.target.value)}
                placeholder="e.g. 160296"
              />
            </div>
          </div>

          {!["CASH_IN", "CASH_OUT", "DEBIT"].includes(form.type) && (
            <>
              <div style={{ marginBottom: 6, fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Receiver Balances
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Old Balance (Before)</label>
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    value={form.oldbalanceDest}
                    onChange={(e) => setField("oldbalanceDest", e.target.value)}
                    placeholder="e.g. 0"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Balance (After)</label>
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    value={form.newbalanceDest}
                    onChange={(e) => setField("newbalanceDest", e.target.value)}
                    placeholder="e.g. 0"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="alert-banner danger" style={{ marginBottom: 16 }}>
              <span className="alert-banner-icon">⚠️</span>
              <div className="alert-banner-body">
                <div className="alert-banner-title">Validation Error</div>
                <div className="alert-banner-desc">{error}</div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn btn-cyan btn-lg"
              style={{ flex: 1 }}
              onClick={analyze}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="btn-spinner" />
                  Analyzing…
                </>
              ) : (
                <>🔍 Analyze Transaction</>
              )}
            </button>
            <button className="btn btn-outline" onClick={reset} disabled={loading}>
              Reset
            </button>
          </div>

          {saved && (
            <div style={{ marginTop: 12, fontSize: 12, color: "var(--green)", textAlign: "center" }}>
              ✓ Transaction saved to database
            </div>
          )}
        </div>

        {/* Result Panel */}
        <div>
          {loading && (
            <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
              <div style={{ fontSize: 48, marginBottom: 20 }}>🔍</div>
              <div style={{ position: "relative", width: 60, height: 60, margin: "0 auto 20px" }}>
                <div style={{
                  position: "absolute", inset: 0,
                  border: "3px solid rgba(0,212,255,0.15)",
                  borderTopColor: "var(--cyan)",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }} />
              </div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Analyzing Transaction</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>
                Running Random Forest model…
              </div>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">🛡️</div>
                <div className="empty-state-title">Awaiting Analysis</div>
                <div className="empty-state-desc">
                  Fill in the transaction details and click <strong>Analyze Transaction</strong> to get the ML prediction.
                </div>
              </div>
            </div>
          )}

          {!loading && result && (
            <div className={`result-panel ${result.is_fraud ? "fraudulent" : "legitimate"}`}>
              <div className="result-verdict">
                <div className={`verdict-icon ${result.is_fraud ? "bad" : "ok"}`}>
                  {result.is_fraud ? "🚨" : "✅"}
                </div>
                <div>
                  <div className={`verdict-title ${result.is_fraud ? "bad" : "ok"}`}>
                    {result.prediction_label} TRANSACTION
                  </div>
                  <div className="verdict-sub">
                    {result.is_fraud
                      ? "This transaction matches known fraud patterns."
                      : "No significant fraud indicators detected."}
                  </div>
                </div>
              </div>

              {/* Fraud probability bar */}
              <div className="risk-meter">
                <div className="risk-meter-label">
                  <span className="risk-meter-title">Fraud Probability</span>
                  <span className="risk-meter-pct" style={{ color: RISK_COLOR[result.risk_level] }}>
                    {(result.fraud_probability * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="progress-bar-wrapper">
                  <div
                    className={`progress-bar-fill ${probBarClass(result.fraud_probability)}`}
                    style={{ width: `${result.fraud_probability * 100}%` }}
                  />
                </div>
              </div>

              {/* Metrics */}
              <div className="result-metrics">
                <div className="result-metric">
                  <div className="result-metric-value" style={{ color: RISK_COLOR[result.risk_level] }}>
                    {(result.fraud_probability * 100).toFixed(1)}%
                  </div>
                  <div className="result-metric-label">Fraud Probability</div>
                </div>
                <div className="result-metric">
                  <div className="result-metric-value">
                    <span className={`badge ${RISK_CLASS[result.risk_level]}`}>{result.risk_level}</span>
                  </div>
                  <div className="result-metric-label" style={{ marginTop: 6 }}>Risk Level</div>
                </div>
                <div className="result-metric">
                  <div className="result-metric-value" style={{ fontSize: 15 }}>
                    {(result.threshold_used * 100).toFixed(0)}%
                  </div>
                  <div className="result-metric-label">Decision Threshold</div>
                </div>
              </div>

              {/* Engineered features */}
              <div className="result-features">
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>
                  Engineered Signals
                </div>
                <div className="feature-row">
                  <span className="feature-name">Amount / Sender Balance Ratio</span>
                  <span className="feature-value" style={{
                    color: result.engineered_features.amount_ratio > 0.95 ? "var(--red)" : "var(--text-primary)"
                  }}>
                    {result.engineered_features.amount_ratio?.toFixed(4)}
                  </span>
                </div>
                <div className="feature-row">
                  <span className="feature-name">Sender Balance Change</span>
                  <span className="feature-value">
                    {fmt(result.engineered_features.balance_change)}
                  </span>
                </div>
                <div className="feature-row">
                  <span className="feature-name">Receiver Balance Change</span>
                  <span className="feature-value">
                    {fmt(result.engineered_features.destination_change)}
                  </span>
                </div>
              </div>

              {result.is_fraud && (
                <div className="alert-banner danger" style={{ marginTop: 16 }}>
                  <span className="alert-banner-icon">⚠️</span>
                  <div className="alert-banner-body">
                    <div className="alert-banner-title">Suspicious Pattern Detected</div>
                    <div className="alert-banner-desc">
                      {result.engineered_features.amount_ratio > 0.95 && ["TRANSFER", "CASH_OUT"].includes(result.payload?.type)
                        ? "Account drained via TRANSFER/CASH_OUT — the dominant fraud pattern in the PaySim dataset."
                        : `High fraud probability (${(result.fraud_probability * 100).toFixed(1)}%) exceeds the model threshold (${(result.threshold_used * 100).toFixed(0)}%).`}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
