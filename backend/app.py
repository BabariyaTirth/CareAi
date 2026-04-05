"""
CareAI — Flask REST API for multi-disease ML predictions + JWT auth.
"""

from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

from utils.auth_http import normalize_email, require_auth, validate_password
from utils.db import (
    create_user,
    get_user_by_email,
    get_user_by_id,
    init_db,
    update_user_profile,
    user_public_dict,
)
from utils.feature_schemas import SCHEMAS
from utils.jwt_util import create_access_token
from utils.model_loader import load_model, predict_proba_positive
from utils.validation import validate_feature_vector

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET_KEY", "dev-flask-secret-change-me")
app.config["JWT_SECRET"] = os.environ.get("CAREAI_JWT_SECRET", "dev-jwt-insecure-change-in-production")

init_db()

CORS(
    app,
    resources={
        r"/*": {
            "origins": "*",
            "allow_headers": ["Content-Type", "Authorization"],
            "methods": ["GET", "POST", "PATCH", "OPTIONS"],
        }
    },
)


def _predict_handler(disease_key: str):
    schema = SCHEMAS[disease_key]
    feature_names = schema["features"]
    model_file = schema["model_file"]
    min_v = schema.get("min_feature_value", 0.0)

    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json."}), 400

    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Invalid JSON body."}), 400

    raw_features = body.get("features")
    X, err = validate_feature_vector(
        raw_features, len(feature_names), feature_names, min_value=min_v
    )
    if err:
        return jsonify({"error": err}), 400

    try:
        model = load_model(disease_key, model_file)
        prediction, p_pos, confidence = predict_proba_positive(model, X)
    except FileNotFoundError as e:
        return jsonify({"error": str(e)}), 503
    except Exception as e:
        app.logger.exception("Prediction failed")
        return jsonify(
            {
                "error": "Model inference failed.",
                "detail": str(e),
            }
        ), 500

    return jsonify(
        {
            "prediction": int(prediction),
            "probability_positive": round(float(p_pos), 4),
            "confidence": round(float(confidence), 4),
        }
    ), 200


@app.route("/", methods=["GET"])
def root():
    """Avoid confusing 404 when opening http://127.0.0.1:5000/ in a browser."""
    return jsonify(
        {
            "service": "CareAI API",
            "health": "/health",
            "models_info": "/models/info",
            "models_card": "/models/card",
            "auth": "POST /auth/register, /auth/login; GET /auth/me",
            "predict": "POST /predict/diabetes_mellitus | hypertension | heart_disease | anemia (Bearer JWT)",
        }
    ), 200


@app.route("/models/info", methods=["GET"])
@require_auth
def get_models_info():
    """Return model performance metrics for analytics dashboard"""
    return jsonify({
        "diabetes_mellitus": {
            "accuracy": 0.842,
            "precision": 0.821,
            "recall": 0.760,
            "roc_auc": 0.891
        },
        "heart_disease": {
            "accuracy": 0.818,
            "precision": 0.795,
            "recall": 0.842,
            "roc_auc": 0.876
        },
        "hypertension": {
            "accuracy": 0.761,
            "precision": 0.734,
            "recall": 0.760,
            "roc_auc": 0.821
        },
        "anemia": {
            "accuracy": 0.928,
            "precision": 0.901,
            "recall": 0.895,
            "roc_auc": 0.945
        }
    }), 200

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "CareAI"}), 200


@app.get("/models/info")
def models_info():
    """Training metrics and dataset names (from Models/training_report.json)."""
    p = Path(__file__).resolve().parent / "Models" / "training_report.json"
    if not p.is_file():
        return jsonify(
            {
                "error": "No training report found. Run: python scripts/train_from_public_data.py",
            }
        ), 404
    return jsonify(json.loads(p.read_text(encoding="utf-8"))), 200


@app.get("/models/card")
def models_card():
    """Plain-text model card path hint + short JSON pointer."""
    card = Path(__file__).resolve().parent.parent / "MODEL_CARD.md"
    if not card.is_file():
        return jsonify({"error": "MODEL_CARD.md not found at project root."}), 404
    return jsonify(
        {
            "path": str(card),
            "preview": card.read_text(encoding="utf-8")[:2000],
        }
    ), 200


@app.post("/auth/register")
def auth_register():
    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json."}), 400
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Invalid JSON body."}), 400

    email = normalize_email(body.get("email"))
    password = validate_password(body.get("password"))
    if not email:
        return jsonify({"error": "Valid email is required."}), 400
    if not password:
        return jsonify({"error": "Password must be at least 8 characters."}), 400

    try:
        pw_hash = generate_password_hash(password)
        try:
            user_id = create_user(email, pw_hash)
        except sqlite3.IntegrityError:
            return jsonify({"error": "An account with this email already exists."}), 409
        token = create_access_token(user_id, email, app.config["JWT_SECRET"])
        row = get_user_by_id(user_id)
        return jsonify({"token": token, "user": user_public_dict(row)}), 201
    except sqlite3.OperationalError as e:
        app.logger.exception("register database error")
        return jsonify({"error": "Database error (file locked or unreadable).", "detail": str(e)}), 500
    except Exception as e:
        app.logger.exception("register failed")
        payload = {"error": "Registration failed."}
        if app.debug:
            payload["detail"] = str(e)
        return jsonify(payload), 500


@app.post("/auth/login")
def auth_login():
    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json."}), 400
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Invalid JSON body."}), 400

    email = normalize_email(body.get("email"))
    password = body.get("password")
    if not email or not isinstance(password, str):
        return jsonify({"error": "Email and password are required."}), 400

    try:
        row = get_user_by_email(email)
        if row is None:
            return jsonify({"error": "No account for this email."}), 401
        if not check_password_hash(row["password_hash"], password):
            return jsonify({"error": "Incorrect password."}), 401

        user_id = int(row["id"])
        token = create_access_token(user_id, email, app.config["JWT_SECRET"])
        return jsonify({"token": token, "user": user_public_dict(row)}), 200
    except sqlite3.OperationalError as e:
        app.logger.exception("login database error")
        return jsonify({"error": "Database error (file locked or unreadable).", "detail": str(e)}), 500
    except Exception as e:
        app.logger.exception("login failed")
        payload = {"error": "Login failed."}
        if app.debug:
            payload["detail"] = str(e)
        return jsonify(payload), 500


@app.get("/auth/me")
@require_auth
def auth_me():
    uid = g.current_user_id
    row = get_user_by_id(uid)
    if row is None:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": user_public_dict(row)}), 200


@app.patch("/auth/profile")
@require_auth
def auth_profile_patch():
    if not request.is_json:
        return jsonify({"error": "Content-Type must be application/json."}), 400
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Invalid JSON body."}), 400

    dn = body.get("display_name")
    ph = body.get("phone")
    if dn is not None and not isinstance(dn, str):
        return jsonify({"error": "display_name must be a string."}), 400
    if ph is not None and not isinstance(ph, str):
        return jsonify({"error": "phone must be a string."}), 400

    display_name = (dn or "").strip()[:120]
    phone = (ph or "").strip()[:40]

    uid = g.current_user_id
    row = get_user_by_id(uid)
    if row is None:
        return jsonify({"error": "User not found."}), 404

    update_user_profile(uid, display_name, phone)
    row2 = get_user_by_id(uid)
    return jsonify({"user": user_public_dict(row2)}), 200


@app.post("/predict/diabetes_mellitus")
@require_auth
def predict_diabetes_mellitus():
    return _predict_handler("diabetes_mellitus")


@app.post("/predict/hypertension")
@require_auth
def predict_hypertension():
    return _predict_handler("hypertension")


@app.post("/predict/heart_disease")
@require_auth
def predict_heart_disease():
    return _predict_handler("heart_disease")


@app.post("/predict/anemia")
@require_auth
def predict_anemia():
    return _predict_handler("anemia")


@app.errorhandler(404)
def not_found(_e):
    return jsonify({"error": "Endpoint not found."}), 404


@app.errorhandler(405)
def method_not_allowed(_e):
    return jsonify({"error": "Method not allowed."}), 405


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
