import json
import time
from pathlib import Path

import joblib
import pandas as pd
import streamlit as st

from features import build_features, TYPES

HERE = Path(__file__).parent
st.set_page_config(page_title="BankGuard Fraud Detection", page_icon="🛡️", layout="wide")


@st.cache_resource
def load_model():
    model = joblib.load(HERE / "bankguard_fraud_model.pkl")
    model.set_params(n_jobs=1)
    meta_path = HERE / "model_meta.json"
    meta = json.load(open(meta_path)) if meta_path.exists() else {"threshold": 0.5}
    return model, meta


try:
    model, meta = load_model()
except FileNotFoundError:
    st.error(
        "Model file not found. Copy `bankguard_fraud_model.pkl` (and `model_meta.json`) "
        "from your notebook folder into the same folder as `app.py`."
    )
    st.stop()

# ---------- example transactions (from the notebook's reference cells) ----------
PRESETS = {
    "Normal payment": dict(type="PAYMENT", step=1, amount=9839.64, oldbalanceOrg=170136.0,
                           newbalanceOrig=160296.36, oldbalanceDest=0.0, newbalanceDest=0.0),
    "Suspicious transfer (account drained)": dict(type="TRANSFER", step=1, amount=181.0, oldbalanceOrg=181.0,
                           newbalanceOrig=0.0, oldbalanceDest=0.0, newbalanceDest=0.0),
    "Suspicious cash-out (account drained)": dict(type="CASH_OUT", step=1, amount=181.0, oldbalanceOrg=181.0,
                           newbalanceOrig=0.0, oldbalanceDest=21182.0, newbalanceDest=0.0),
    "Custom": None,
}
FIELDS = ["type", "step", "amount", "oldbalanceOrg", "newbalanceOrig", "oldbalanceDest", "newbalanceDest"]


def apply_preset():
    p = PRESETS[st.session_state["preset"]]
    if p:
        for k in FIELDS:
            st.session_state[k] = p[k]


if "type" not in st.session_state:
    st.session_state["preset"] = "Normal payment"
    apply_preset()

# ---------- sidebar ----------
with st.sidebar:
    st.header("Model")
    st.write("Random Forest · 30 trees · class-weight balanced")
    threshold = st.slider("Decision threshold (τ)", 0.05, 0.95, float(meta.get("threshold", 0.5)), 0.05,
                          help="Transactions with fraud probability ≥ τ are flagged.")
    st.divider()
    st.caption("Test-set results (1.27M transactions, from the notebook)")
    c1, c2 = st.columns(2)
    c1.metric("Precision", "1.0000")
    c2.metric("Recall", "0.9976")
    c1.metric("ROC-AUC", "0.9988")
    c2.metric("PR-AUC", "0.9976")

st.title("🛡️ BankGuard – Fraud Detection Demo")
st.caption("Enter a transaction and the trained model scores it in real time.")

tab1, tab2 = st.tabs(["Single transaction", "Batch (CSV)"])

# ---------- single transaction ----------
with tab1:
    st.selectbox("Load an example", list(PRESETS), key="preset", on_change=apply_preset)
    left, right = st.columns([1, 1], gap="large")

    with left:
        st.selectbox("Transaction type", TYPES, key="type")
        a, b = st.columns(2)
        a.number_input("Step (hour of simulation)", min_value=1, step=1, key="step")
        b.number_input("Amount", min_value=0.0, step=100.0, key="amount")
        a.number_input("Sender balance – before", min_value=0.0, step=100.0, key="oldbalanceOrg")
        b.number_input("Sender balance – after", min_value=0.0, step=100.0, key="newbalanceOrig")
        a.number_input("Receiver balance – before", min_value=0.0, step=100.0, key="oldbalanceDest")
        b.number_input("Receiver balance – after", min_value=0.0, step=100.0, key="newbalanceDest")
        go = st.button("Check transaction", type="primary", width="stretch")

    with right:
        if go:
            raw = pd.DataFrame([{k: st.session_state[k] for k in FIELDS}])
            feats = build_features(raw)
            t0 = time.perf_counter()
            prob = float(model.predict_proba(feats)[0, 1])
            ms = (time.perf_counter() - t0) * 1000
            is_fraud = prob >= threshold

            if is_fraud:
                st.error(f"🚨 **FRAUD ALERT** — fraud probability {prob:.1%}")
            else:
                st.success(f"✅ **Looks legitimate** — fraud probability {prob:.1%}")
            st.progress(min(max(prob, 0.0), 1.0))
            st.caption(f"Threshold τ = {threshold:.2f} · inference time {ms:.1f} ms")

            st.subheader("Why? Engineered signals")
            f = feats.iloc[0]
            m1, m2, m3 = st.columns(3)
            m1.metric("Amount / balance", f"{f['amount_ratio']:.2f}")
            m2.metric("Sender balance change", f"{f['balance_change']:,.0f}")
            m3.metric("Receiver balance change", f"{f['destination_change']:,.0f}")
            if f["amount_ratio"] > 0.95 and raw.loc[0, "type"] in ("TRANSFER", "CASH_OUT"):
                st.info("The transaction empties almost the whole sender balance via TRANSFER/CASH_OUT, "
                        "the dominant fraud pattern in this dataset.")
            with st.expander("Full feature vector sent to the model"):
                st.dataframe(feats.T.rename(columns={0: "value"}), width="stretch")
        else:
            st.info("Pick an example or enter values, then click **Check transaction**.")

# ---------- batch ----------
with tab2:
    st.write("Upload a CSV with columns: `" + "`, `".join(FIELDS) + "` (extra columns are ignored, e.g. `isFraud`).")
    up = st.file_uploader("CSV file", type="csv")
    if up:
        df = pd.read_csv(up)
        missing = [c for c in FIELDS if c not in df.columns]
        if missing:
            st.error(f"Missing columns: {missing}")
        else:
            probs = model.predict_proba(build_features(df))[:, 1]
            out = df.copy()
            out["fraud_probability"] = probs.round(4)
            out["flagged"] = probs >= threshold
            k1, k2, k3 = st.columns(3)
            k1.metric("Transactions", f"{len(out):,}")
            k2.metric("Flagged as fraud", f"{int(out['flagged'].sum()):,}")
            if "isFraud" in out.columns:
                caught = int((out["flagged"] & (out["isFraud"] == 1)).sum())
                k3.metric("Actual frauds caught", f"{caught} / {int(out['isFraud'].sum())}")
            st.dataframe(out.sort_values("fraud_probability", ascending=False).head(500),
                         width="stretch")
            st.download_button("Download results", out.to_csv(index=False), "scored_transactions.csv")
