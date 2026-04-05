"""
Train CareAI .sav models from public / documented sources and write metrics.

Run from backend/:
  python scripts/train_from_public_data.py

Outputs:
  Models/*.sav
  Models/training_report.json   — accuracy, precision, recall, ROC-AUC (hold-out)

Restart Flask after training so joblib cache reloads models.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split

BACKEND = Path(__file__).resolve().parent.parent
MODELS_DIR = BACKEND / "Models"
sys.path.insert(0, str(BACKEND))

from utils.feature_schemas import SCHEMAS  # noqa: E402

PIMA_URL = "https://raw.githubusercontent.com/jbrownlee/Datasets/master/pima-indians-diabetes.data.csv"
CLEVELAND_URL = (
    "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"
)
SAHEART_URL = "https://web.stanford.edu/~hastie/ElemStatLearn/datasets/SAheart.data"

CLF = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    min_samples_leaf=2,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1,
)


def _metrics(y_true, y_pred, y_proba_pos: np.ndarray | None) -> dict:
    m = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
    }
    try:
        if y_proba_pos is not None and len(np.unique(y_true)) > 1:
            m["roc_auc"] = float(roc_auc_score(y_true, y_proba_pos))
        else:
            m["roc_auc"] = None
    except Exception:
        m["roc_auc"] = None
    return m


def _fit_save(key: str, X: np.ndarray, y: np.ndarray, meta: dict, report: dict) -> None:
    strat = y if len(np.unique(y)) > 1 else None
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=strat
    )
    clf = CLF
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    y_proba = clf.predict_proba(X_test)[:, 1] if hasattr(clf, "predict_proba") else None
    report[key] = {**meta, "metrics": _metrics(y_test, y_pred, y_proba)}
    out = MODELS_DIR / SCHEMAS[key]["model_file"]
    joblib.dump(clf, out)
    print(f"Wrote {out}")


def load_pima() -> tuple[np.ndarray, np.ndarray]:
    cols = [
        "Pregnancies",
        "Glucose",
        "BloodPressure",
        "SkinThickness",
        "Insulin",
        "BMI",
        "DiabetesPedigreeFunction",
        "Age",
        "Outcome",
    ]
    df = pd.read_csv(PIMA_URL, names=cols, header=None)
    for c in ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]:
        df.loc[df[c] == 0, c] = np.nan
    df = df.dropna()
    feats = SCHEMAS["diabetes_mellitus"]["features"]
    X = df[feats].astype(float).values
    y = df["Outcome"].astype(int).values
    return X, y


def load_cleveland() -> tuple[np.ndarray, np.ndarray]:
    names = [
        "age",
        "sex",
        "cp",
        "trestbps",
        "chol",
        "fbs",
        "restecg",
        "thalach",
        "exang",
        "oldpeak",
        "slope",
        "ca",
        "thal",
        "target",
    ]
    df = pd.read_csv(CLEVELAND_URL, names=names, na_values="?")
    df = df.dropna()
    df["target"] = (df["target"] > 0).astype(int)
    feats = SCHEMAS["heart_disease"]["features"]
    X = df[feats].astype(float).values
    y = df["target"].astype(int).values
    return X, y


def load_saheart() -> tuple[np.ndarray, np.ndarray]:
    df = pd.read_csv(SAHEART_URL)
    df["Family_history_CHD"] = (df["famhist"] == "Present").astype(int)
    rename_map = {
        "sbp": "Systolic_BP",
        "tobacco": "Tobacco_cumulative",
        "ldl": "LDL_cholesterol",
        "adiposity": "Adiposity",
        "typea": "TypeA_behavior_score",
        "obesity": "Obesity",
        "alcohol": "Alcohol_index",
        "age": "Age",
    }
    for old, new in rename_map.items():
        df[new] = df[old]
    feats = SCHEMAS["hypertension"]["features"]
    X = df[feats].astype(float).values
    y = df["chd"].astype(int).values
    return X, y


def build_anemia_semi_synthetic(n: int = 900, seed: int = 42) -> tuple[np.ndarray, np.ndarray]:
    """
    Semi-synthetic CBC: WHO-style Hb cutoffs with label noise (educational only).
    """
    rng = np.random.default_rng(seed)
    sex = rng.integers(0, 2, n)
    age = rng.integers(2, 95, n).astype(float)
    hgb = rng.normal(13.2, 2.3, n)
    hgb = np.clip(hgb, 5.0, 20.0)
    rule = ((sex == 0) & (hgb < 12.0)) | ((sex == 1) & (hgb < 13.0))
    y = rule.astype(int)
    flip = rng.random(n) < 0.07
    y[flip] = 1 - y[flip]
    rbc = np.clip(hgb / 3.15 + rng.normal(0, 0.25, n), 2.5, 6.5)
    mcv = np.clip(rng.normal(88.0, 7.0, n), 60, 110)
    mch = np.clip(rng.normal(29.0, 2.5, n), 20, 38)
    hct = np.clip(hgb * 2.85 + rng.normal(0, 1.5, n), 20, 55)
    rdw = np.clip(rng.normal(13.5, 1.8, n), 10, 22)
    ferritin = np.where(y == 1, rng.lognormal(2.8, 1.0, n), rng.lognormal(4.4, 0.75, n))
    ferritin = np.clip(ferritin, 1.0, 500.0)
    iron = np.where(y == 1, np.clip(rng.normal(42.0, 22.0, n), 0, 200), np.clip(rng.normal(95.0, 28.0, n), 0, 220))
    sex_f = sex.astype(float)
    X = np.column_stack([age, sex_f, hgb, rbc, mcv, mch, hct, rdw, ferritin, iron])
    X = np.clip(X, 0.0, None)
    return X, y


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    report: dict = {}

    X, y = load_pima()
    _fit_save(
        "diabetes_mellitus",
        X,
        y,
        {
            "dataset": "Pima Indians Diabetes Database (UCI; mirror: jbrownlee/Datasets)",
            "target": "Onset of diabetes within 5 years (binary)",
        },
        report,
    )

    X, y = load_cleveland()
    _fit_save(
        "heart_disease",
        X,
        y,
        {
            "dataset": "Heart Disease — Cleveland (UCI)",
            "target": "Angiographic heart disease (binary: any of 1–4)",
        },
        report,
    )

    X, y = load_saheart()
    _fit_save(
        "hypertension",
        X,
        y,
        {
            "dataset": "SAheart — ElemStatLearn / Stanford (South African CHD cohort)",
            "target": "Coronary heart disease (chd); includes systolic BP and lipids",
            "note": "UI label ‘Hypertension’ reflects BP-related cardiovascular screening; model trained on CHD outcome.",
        },
        report,
    )

    X, y = build_anemia_semi_synthetic()
    _fit_save(
        "anemia",
        X,
        y,
        {
            "dataset": "Semi-synthetic CBC (WHO Hb thresholds + noise)",
            "target": "Proxy anemia label (educational; not real patients)",
            "note": "Replace with licensed CBC data for research use.",
        },
        report,
    )

    rep_path = MODELS_DIR / "training_report.json"
    rep_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Wrote {rep_path}")


if __name__ == "__main__":
    main()
