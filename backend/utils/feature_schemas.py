"""
Feature definitions per condition — order MUST match training / .sav model input.
All clinical measurements here are expected ≥ 0 (validated in validation.py).

Dataset citations (see scripts/train_from_public_data.py, MODEL_CARD.md):
- diabetes_mellitus: Pima Indians Diabetes (UCI, via public mirror)
- heart_disease: Cleveland heart disease (UCI)
- hypertension: SAheart — South African heart disease risk (Hastie et al. / Stanford ESL); target CHD
- anemia: semi-synthetic CBC-style (WHO Hb thresholds + noise); replace with real labs for research
"""

DIABETES_MELLITUS_FEATURES = [
    "Pregnancies",
    "Glucose",
    "BloodPressure",
    "SkinThickness",
    "Insulin",
    "BMI",
    "DiabetesPedigreeFunction",
    "Age",
]

# Stanford SAheart: sbp, lifestyle, lipids → CHD (cardiovascular / BP-related screening)
HYPERTENSION_FEATURES = [
    "Systolic_BP",
    "Tobacco_cumulative",
    "LDL_cholesterol",
    "Adiposity",
    "Family_history_CHD",
    "TypeA_behavior_score",
    "Obesity",
    "Alcohol_index",
    "Age",
]

HEART_DISEASE_FEATURES = [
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
]

ANEMIA_FEATURES = [
    "Age",
    "Sex",
    "Hemoglobin",
    "RBC_count",
    "MCV",
    "MCH",
    "Hematocrit",
    "RDW",
    "Ferritin",
    "Serum_iron",
]

SCHEMAS = {
    "diabetes_mellitus": {
        "features": DIABETES_MELLITUS_FEATURES,
        "model_file": "diabetes_mellitus_model.sav",
        "min_feature_value": 0.0,
        "dataset_name": "Pima Indians Diabetes (UCI)",
    },
    "hypertension": {
        "features": HYPERTENSION_FEATURES,
        "model_file": "hypertension_model.sav",
        "min_feature_value": 0.0,
        "dataset_name": "SAheart — South African CHD risk (Stanford ESL)",
    },
    "heart_disease": {
        "features": HEART_DISEASE_FEATURES,
        "model_file": "heart_disease_model.sav",
        "min_feature_value": 0.0,
        "dataset_name": "Cleveland heart disease (UCI)",
    },
    "anemia": {
        "features": ANEMIA_FEATURES,
        "model_file": "anemia_model.sav",
        "min_feature_value": 0.0,
        "dataset_name": "Semi-synthetic CBC (WHO Hb rules; educational)",
    },
}
