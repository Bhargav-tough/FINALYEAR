import pandas as pd

TYPES = ["CASH_IN", "CASH_OUT", "DEBIT", "PAYMENT", "TRANSFER"]

FEATURE_COLUMNS = [
    "step", "amount", "oldbalanceOrg", "newbalanceOrig",
    "oldbalanceDest", "newbalanceDest",
    "type_CASH_IN", "type_CASH_OUT", "type_DEBIT", "type_PAYMENT", "type_TRANSFER",
    "balance_change", "destination_change", "amount_ratio",
]

def build_features(raw: pd.DataFrame) -> pd.DataFrame:
    """raw needs: step, type, amount, oldbalanceOrg, newbalanceOrig, oldbalanceDest, newbalanceDest."""
    out = pd.DataFrame(index=raw.index)
    for c in ["step", "amount", "oldbalanceOrg", "newbalanceOrig", "oldbalanceDest", "newbalanceDest"]:
        out[c] = raw[c].astype(float)
    for t in TYPES:
        out["type_" + t] = (raw["type"] == t).astype(int)
    out["balance_change"] = out["oldbalanceOrg"] - out["newbalanceOrig"]
    out["destination_change"] = out["newbalanceDest"] - out["oldbalanceDest"]
    out["amount_ratio"] = out["amount"] / (out["oldbalanceOrg"] + 1)
    return out[FEATURE_COLUMNS]
