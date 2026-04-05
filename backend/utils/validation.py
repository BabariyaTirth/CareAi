"""Validate prediction payloads: type, length, numeric coercion, optional minimum value."""

from __future__ import annotations

from typing import Any

import numpy as np


def validate_feature_vector(
    raw: Any,
    expected_len: int,
    feature_names: list[str],
    min_value: float | None = 0.0,
) -> tuple[np.ndarray, str | None]:
    """
    Returns (X as shape (1, n_features), error_message).
    error_message is None if valid.
    If min_value is not None, each feature must be >= min_value.
    """
    if raw is None:
        return np.array([]), "Missing 'features' in JSON body."

    if isinstance(raw, dict):
        values = []
        for key in feature_names:
            if key not in raw:
                return np.array([]), f"Missing feature key: {key}"
            values.append(raw[key])
        raw = values

    if not isinstance(raw, list):
        return np.array([]), "'features' must be a list of numbers (or object with feature keys)."

    if len(raw) != expected_len:
        return (
            np.array([]),
            f"Expected {expected_len} features (model order), received {len(raw)}.",
        )

    nums: list[float] = []
    for i, v in enumerate(raw):
        name = feature_names[i] if i < len(feature_names) else str(i)
        if v is None:
            return np.array([]), f"Feature '{name}' is null."
        try:
            fv = float(v)
        except (TypeError, ValueError):
            return np.array([]), f"Feature '{name}' must be numeric."
        if not np.isfinite(fv):
            return np.array([]), f"Feature '{name}' must be finite."
        if min_value is not None and fv < min_value:
            return (
                np.array([]),
                f"Feature '{name}' cannot be negative (minimum allowed is {min_value}).",
            )
        nums.append(fv)

    return np.array([nums], dtype=np.float64), None
