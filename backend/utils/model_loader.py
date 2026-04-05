"""Load and cache joblib models from the Models/ directory."""

from __future__ import annotations

from pathlib import Path

import joblib
import numpy as np

_MODELS: dict[str, object] = {}
_MODELS_DIR = Path(__file__).resolve().parent.parent / "Models"


def get_models_dir() -> Path:
    return _MODELS_DIR


def load_model(model_key: str, filename: str) -> object:
    if model_key in _MODELS:
        return _MODELS[model_key]

    path = _MODELS_DIR / filename
    if not path.is_file():
        raise FileNotFoundError(f"Model file not found: {path}")

    m = joblib.load(path)
    _MODELS[model_key] = m
    return m


def clear_cache() -> None:
    _MODELS.clear()


def _clamp_unit_probability(x: float) -> float:
    """Keep probabilities in [0, 1] for stable API / UI percentages."""
    return float(min(1.0, max(0.0, x)))


def predict_binary(model: object, X) -> int:
    """Hard class label 0 or 1."""
    pred = model.predict(X)
    out = int(pred[0])
    if out not in (0, 1):
        out = 1 if out > 0 else 0
    return out


def predict_proba_positive(model: object, X) -> tuple[int, float, float]:
    """
    Returns (predicted_class_0_or_1, P(class=1), confidence).
    confidence = max(P(0), P(1)). Uses argmax(proba) when predict_proba exists.
    """
    if hasattr(model, "predict_proba"):
        proba = np.asarray(model.predict_proba(X)[0], dtype=np.float64)
        confidence = float(np.max(proba))
        pred_label = int(np.argmax(proba))
        if proba.size >= 2:
            p_pos = float(proba[1])
        else:
            p_pos = float(proba[0])
        if pred_label not in (0, 1):
            pred_label = 1 if pred_label > 0 else 0
        return pred_label, _clamp_unit_probability(p_pos), _clamp_unit_probability(confidence)

    pred_label = predict_binary(model, X)
    p_pos = 1.0 if pred_label == 1 else 0.0
    return pred_label, _clamp_unit_probability(p_pos), 1.0
