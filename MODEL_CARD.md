# CareAI — Model card & limitations

## Intended use

- **Education / coursework:** Demonstrate a full-stack ML pipeline (data → train → REST API → UI) for healthcare-style **tabular screening**, not clinical care.
- **Not** a medical device, not FDA/CE cleared, **not** for diagnosis or treatment decisions.

## Model family

| UI label           | Backend key        | Algorithm        | Training data (see `scripts/train_from_public_data.py`) |
|--------------------|--------------------|------------------|---------------------------------------------------------|
| Diabetes Mellitus  | `diabetes_mellitus`| RandomForest     | **Pima Indians Diabetes** (UCI; public CSV mirror)      |
| Hypertension*      | `hypertension`     | RandomForest     | **SAheart** — South African CHD cohort (Stanford ESL)   |
| Heart Disease      | `heart_disease`    | RandomForest     | **Cleveland** heart disease (UCI)                       |
| Anemia             | `anemia`           | RandomForest     | **Semi-synthetic CBC** (WHO-style Hb rules + noise)     |

\*The **Hypertension** screen uses **CHD presence** as the training target on **SAheart** (includes systolic BP, lipids, lifestyle). The name reflects **BP-related cardiovascular risk education**; it does **not** replace BP measurement or hypertension guidelines.

## Outputs

- **`prediction`:** 0 or 1 (argmax over class probabilities from `predict_proba`).
- **`probability_positive`:** Estimated \(P(\text{class }1)\); **not** calibrated unless you add calibration.
- **`confidence`:** \(\max_k P(\text{class }k)\) on the predicted distribution — **model confidence**, not clinical certainty.

## Limitations & bias

- **Selection bias:** Public datasets (Pima, Cleveland, SAheart) reflect specific populations, eras, and inclusion rules; **they do not generalize** to all patients.
- **Anemia model:** Labels are **rule-based on simulated labs** — **not real patient outcomes**; for demos only until replaced with licensed data.
- **No causality:** Associations from ML do **not** imply cause; do not use outputs to explain *why* someone is sick.
- **Data drift:** Performance degrades if real-world inputs differ from training distribution.
- **Missing multimodal data:** No imaging, notes, or time series — only numeric forms aligned to training columns.
- **Class imbalance:** Handled with `class_weight='balanced'` in training; metrics on hold-out sets are in `Models/training_report.json`.

## Ethical & safety notes

- **Do not** use for triage, dosing, or withholding care.
- **Always** encourage professional **check-ups** and laboratory confirmation.
- Logged user accounts are for **demo auth** only; production would need HIPAA/GDPR-compliant design.

## Metrics

After training, see **`backend/Models/training_report.json`** for hold-out **accuracy, precision, recall, ROC-AUC** per model.

## Deep learning (optional)

See **`notebooks/CareAI_DL_MNIST_demo.ipynb`** for a small CNN on MNIST as a **pattern-recognition analogue** (not medical imaging). Requires `tensorflow` or `torch` if you run those cells.

## Contact / maintenance

- Retrain: `python scripts/train_from_public_data.py` from `backend/` (requires network for UCI/Stanford URLs).
- Restart Flask after replacing `.sav` files so caches reload.
