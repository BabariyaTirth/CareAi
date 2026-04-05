# CareAI — Multi-disease healthcare prediction system

React dashboard → Flask REST API → JWT auth → **RandomForest** models trained on **public / documented data** (see `scripts/train_from_public_data.py`) → JSON with **`prediction`**, **`probability_positive`**, **`confidence`**.

- **Model card & limitations:** `MODEL_CARD.md` (also `GET /models/card`).
- **Hold-out metrics:** `GET /models/info` or `backend/Models/training_report.json` after training.
- **EDA:** `notebooks/CareAI_EDA.ipynb` · **Optional DL demo:** `notebooks/CareAI_DL_MNIST_demo.ipynb` (install `jupyter` / `tensorflow` as needed).

**Auth:** sign up / sign in stores a JWT in `localStorage`. All `/predict/*` routes require `Authorization: Bearer <token>`.

---

## Folder structure

```
CareAI/
├── MODEL_CARD.md              # Limitations, bias, dataset citations
├── notebooks/
│   ├── CareAI_EDA.ipynb       # EDA + metrics examples
│   └── CareAI_DL_MNIST_demo.ipynb  # Optional CNN (MNIST)
├── backend/
│   ├── app.py                 # Flask app, CORS, /auth/*, /predict/* (JWT)
│   ├── requirements.txt
│   ├── careai.db              # SQLite users (created on first run)
│   ├── Models/                # *.sav (joblib) — swap with your trained models
│   │   ├── diabetes_mellitus_model.sav
│   │   ├── hypertension_model.sav
│   │   ├── heart_disease_model.sav
│   │   ├── anemia_model.sav
│   │   └── training_report.json   # accuracy, precision, recall, ROC-AUC
│   ├── utils/
│   │   ├── feature_schemas.py # Feature names and order (must match training)
│   │   ├── validation.py      # JSON + numeric validation
│   │   ├── model_loader.py    # joblib load + cache
│   │   ├── db.py              # SQLite users
│   │   ├── jwt_util.py        # JWT create/decode
│   │   └── auth_http.py       # email/password checks, @require_auth
│   └── scripts/
│       ├── train_from_public_data.py # Train on Pima, Cleveland, SAheart, semi-synthetic anemia
│       └── train_and_save_models.py  # Deprecated wrapper → runs train_from_public_data
├── frontend/
│   ├── package.json
│   ├── vite.config.js         # Dev proxy → :5000
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── api.js
│       ├── authStorage.js
│       ├── AuthScreen.jsx
│       ├── Dashboard.jsx
│       └── featureSchemas.js  # Mirrors backend feature order
└── README.md
```

---

## Step-by-step run instructions

### 1. Backend

```powershell
cd CareAI\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Train / refresh models from public sources (needs internet for UCI / Stanford URLs):

```powershell
python scripts\train_from_public_data.py
```

Restart `python app.py` after training so Flask reloads joblib caches.

Start API:

```powershell
python app.py
```

Health check: open `http://127.0.0.1:5000/health`

### 2. Frontend

New terminal:

```powershell
cd CareAI\frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Dev server proxies `/predict`, `/auth`, `/health`, and `/models` to Flask.

Set a strong secret in production: environment variable `CAREAI_JWT_SECRET` (Flask reads it on startup).

**Production / separate hosts:** set `VITE_API_URL=http://127.0.0.1:5000` (copy `.env.example` to `.env`) and ensure Flask CORS allows your origin.

---

## API contract

### Auth (no token required)

- **POST** `/auth/register` — body `{ "email": "...", "password": "..." }` (password ≥ 8 chars). Response `201` with `{ "token", "user" }`.
- **POST** `/auth/login` — same body. Response `200` with `{ "token", "user" }`.
- **GET** `/auth/me` — header `Authorization: Bearer <token>`. Response `200` with `{ "user": { "id", "email" } }`.

### Predictions

Endpoints (all **POST**, JSON body, **`Authorization: Bearer <token>`**):

- `/predict/diabetes_mellitus` — Diabetes Mellitus (8 features, all ≥ 0)
- `/predict/hypertension` — Hypertension (10 features, all ≥ 0)
- `/predict/heart_disease` — Heart Disease (13 features, all ≥ 0)
- `/predict/anemia` — Anemia (10 features, all ≥ 0)

Negative values return **400** with a field-level message.

**Body (object form — recommended):**

```json
{
  "features": {
    "Pregnancies": 1,
    "Glucose": 120,
    ...
  }
}
```

**Body (list form — order must match `utils/feature_schemas.py`):**

```json
{
  "features": [1, 120, 70, 20, 80, 28.5, 0.5, 35]
}
```

**Success:** `200` — `{ "prediction": 0|1, "probability_positive": 0..1, "confidence": 0..1 }`  
(`confidence` = max class probability from `predict_proba`; not calibrated unless you add calibration.)

**Public (no auth):** `GET /models/info` — training metrics JSON · `GET /models/card` — model card text preview

**Errors:** `400` validation, `503` model file missing, `500` inference failure.

---

## 1. System architecture (viva)

- **Presentation:** React SPA collects structured inputs per disease and calls the correct REST path.
- **Application / inference:** Flask receives JSON, validates shape and types, loads the cached sklearn model from disk, runs `predict`, returns a binary label.
- **Model artifacts:** Trained estimators serialized with **joblib** (`.sav`) under `Models/`; swapping files swaps behavior without changing API shape.

Data flow: **Browser → HTTP POST → Flask handler → validator → joblib model → JSON response → UI state (loading / error / result).**

---

## 2. How ML models work here

Each disease has a dedicated classifier (e.g. `RandomForestClassifier` in the demo script). At **train** time, features are a fixed-width numeric vector in a **fixed order** (defined once in `feature_schemas.py`). At **predict** time, the same order is enforced by validation; inputs are shaped as `(1, n_features)` before `model.predict(X)`. The API exposes only the final class (`0` or `1`), not probabilities (you could extend with `predict_proba`).

---

## 3. Role of each technology

| Technology | Role |
|------------|------|
| **React** | Dashboard UX: sidebar, dynamic forms, loading/error/success, responsive layout. |
| **Flask** | REST API, routing, CORS, input validation, orchestration of model load and predict. |
| **joblib / .sav** | Persist and reload trained sklearn (or compatible) objects efficiently on the server. |
| **scikit-learn** | Demo training and typical production pattern for tabular binary classifiers. |

---

## 4. Limitations

- **Not a medical device:** Outputs are not validated for clinical use; demo models may be random or weakly trained.
- **Calibration & drift:** No monitoring of data drift, threshold tuning, or calibration for risk scores.
- **No probabilities / explainability** in the default response (only hard class).
- **Feature semantics:** Real EHR data needs strict preprocessing (encoding, imputation) aligned with training — the API assumes numeric inputs already match training.
- **Security:** No auth, rate limiting, or PHI handling — required for real healthcare deployments.

---

## 5. Possible future improvements

- Add `predict_proba`, SHAP, or feature-importance snippets for transparency.
- Model registry (versioned artifacts), A/B testing, and canary deploys.
- OAuth2 / JWT, HTTPS, audit logs, and PII-safe logging.
- Batch predict endpoint and OpenAPI (Swagger) docs.
- CI tests: contract tests for feature length and schema sync between frontend and backend.

---

## Common errors and fixes

| Symptom | Likely cause | Fix |
|---------|----------------|-----|
| `503` / model file not found | `.sav` missing under `backend/Models/` | Run `python scripts/train_and_save_models.py` or copy your trained files with names from `feature_schemas.py`. |
| CORS error in browser | Frontend hits Flask from a different origin without CORS | Use Vite proxy in dev, or set `CORS` origins / use `VITE_API_URL` with proper Flask CORS. |
| `Expected N features` | Wrong number of inputs | Match field count and order to `feature_schemas.py` / `featureSchemas.js`. |
| `Content-Type must be application/json` | Missing header | Send `Content-Type: application/json` with a JSON body. |
| Flask `ModuleNotFoundError: utils` | Wrong working directory | Run `python app.py` from `backend/`, not from repo root. |
| Prediction always random | Demo models trained on noise | Retrain on real labeled data and replace `.sav` files. |

---

## Replacing with your real models

1. Train with the **same feature order** as `utils/feature_schemas.py` (or update that file and the frontend mirror together).
2. Save with `joblib.dump(model, "Models/diabetes_model.sav")` (etc.).
3. Ensure the loaded object implements `.predict(X)` with `X` of shape `(n_samples, n_features)`.
