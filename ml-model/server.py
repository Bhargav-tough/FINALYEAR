"""
BankGuard FastAPI Prediction Server
Loads the trained Random Forest model once and serves predictions.
"""
import json
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from features import build_features, TYPES

HERE = Path(__file__).parent

# ---------------------------------------------------------------------------
# Boot-time model load
# ---------------------------------------------------------------------------
try:
    model = joblib.load(HERE / "bankguard_fraud_model.pkl")
    model.set_params(n_jobs=1)
    meta_path = HERE / "model_meta.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {"threshold": 0.5}
    THRESHOLD: float = float(meta.get("threshold", 0.5))
    print(f"[BankGuard] Model loaded. Threshold={THRESHOLD}")
except FileNotFoundError as exc:
    raise RuntimeError("bankguard_fraud_model.pkl not found in ml-model/") from exc

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="BankGuard ML API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TransactionInput(BaseModel):
    type: str = Field(..., description="CASH_IN | CASH_OUT | DEBIT | PAYMENT | TRANSFER")
    step: int = Field(..., ge=1)
    amount: float = Field(..., ge=0)
    oldbalanceOrg: float = Field(..., ge=0)
    newbalanceOrig: float = Field(..., ge=0)
    oldbalanceDest: float = Field(..., ge=0)
    newbalanceDest: float = Field(..., ge=0)


class PredictionResponse(BaseModel):
    is_fraud: bool
    fraud_probability: float
    risk_level: str          # LOW | MEDIUM | HIGH | CRITICAL
    prediction_label: str    # LEGITIMATE | FRAUDULENT
    threshold_used: float
    engineered_features: dict


def _risk_level(prob: float) -> str:
    if prob < 0.25:
        return "LOW"
    if prob < 0.50:
        return "MEDIUM"
    if prob < 0.75:
        return "HIGH"
    return "CRITICAL"


@app.get("/health")
def health():
    return {"status": "ok", "threshold": THRESHOLD}


@app.post("/predict", response_model=PredictionResponse)
def predict(tx: TransactionInput):
    if tx.type not in TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"type must be one of {TYPES}",
        )

    raw = pd.DataFrame([tx.model_dump()])
    feats = build_features(raw)
    prob = float(model.predict_proba(feats)[0, 1])
    is_fraud = prob >= THRESHOLD

    engineered = {
        "balance_change": float(feats.iloc[0]["balance_change"]),
        "destination_change": float(feats.iloc[0]["destination_change"]),
        "amount_ratio": float(feats.iloc[0]["amount_ratio"]),
    }

    return PredictionResponse(
        is_fraud=is_fraud,
        fraud_probability=round(prob, 6),
        risk_level=_risk_level(prob),
        prediction_label="FRAUDULENT" if is_fraud else "LEGITIMATE",
        threshold_used=THRESHOLD,
        engineered_features=engineered,
    )
