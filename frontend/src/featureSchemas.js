/**
 * Must match backend utils/feature_schemas.py — feature order is binding.
 */

export const DISEASES = [
  {
    id: "diabetes_mellitus",
    label: "Diabetes Mellitus",
    endpoint: "/predict/diabetes_mellitus",
    description:
      "Pima-style inputs (8 measures). Trained on Pima Indians Diabetes (UCI). Zeros only where clinically meaningful (e.g. pregnancies).",
    features: [
      { key: "Pregnancies", label: "Pregnancies (count)", step: "1", placeholder: "0", min: 0 },
      { key: "Glucose", label: "Glucose (mg/dL)", step: "0.1", placeholder: "120", min: 0 },
      { key: "BloodPressure", label: "Blood pressure (mm Hg)", step: "0.1", placeholder: "70", min: 0 },
      { key: "SkinThickness", label: "Skin fold thickness (mm)", step: "0.1", placeholder: "20", min: 0 },
      { key: "Insulin", label: "Insulin (μU/ml)", step: "0.1", placeholder: "80", min: 0 },
      { key: "BMI", label: "BMI (kg/m²)", step: "0.01", placeholder: "28.5", min: 0 },
      {
        key: "DiabetesPedigreeFunction",
        label: "Diabetes pedigree function",
        step: "0.001",
        placeholder: "0.5",
        min: 0,
      },
      { key: "Age", label: "Age (years)", step: "1", placeholder: "35", min: 0 },
    ],
  },
  {
    id: "hypertension",
    label: "Hypertension (CV risk)",
    endpoint: "/predict/hypertension",
    description:
      "The SAheart dataset: Blood pressure, cholesterol, and lifestyle factors used to predict coronary heart disease (CHD).",
    features: [
      { key: "Systolic_BP", label: "Systolic BP (mm Hg)", step: "0.1", placeholder: "130", min: 0 },
      { key: "Tobacco_cumulative", label: "Tobacco exposure (cumulative kg)", step: "0.01", placeholder: "0", min: 0 },
      { key: "LDL_cholesterol", label: "LDL cholesterol", step: "0.01", placeholder: "4.5", min: 0 },
      { key: "Adiposity", label: "Adiposity index", step: "0.01", placeholder: "25", min: 0 },
      { key: "Family_history_CHD", label: "Family history CHD (0 = no, 1 = yes)", step: "1", placeholder: "0", min: 0 },
      { key: "TypeA_behavior_score", label: "Type-A behavior score", step: "0.1", placeholder: "50", min: 0 },
      { key: "Obesity", label: "Obesity (BMI proxy in cohort)", step: "0.01", placeholder: "26", min: 0 },
      { key: "Alcohol_index", label: "Alcohol index", step: "0.01", placeholder: "10", min: 0 },
      { key: "Age", label: "Age (years)", step: "1", placeholder: "52", min: 0 },
    ],
  },
  {
    id: "heart_disease",
    label: "Heart Disease",
    endpoint: "/predict/heart_disease",
    description:
      "Cleveland UCI attributes (13 fields, ≥ 0). Trained on processed Cleveland heart disease data.",
    features: [
      { key: "age", label: "Age (years)", step: "1", placeholder: "54", min: 0 },
      { key: "sex", label: "Sex (0 = female, 1 = male)", step: "1", placeholder: "1", min: 0 },
      { key: "cp", label: "Chest pain type (encoded 0–3)", step: "1", placeholder: "2", min: 0 },
      { key: "trestbps", label: "Resting BP (mm Hg)", step: "1", placeholder: "130", min: 0 },
      { key: "chol", label: "Cholesterol (mg/dL)", step: "1", placeholder: "240", min: 0 },
      { key: "fbs", label: "Fasting blood sugar > 120 (0/1)", step: "1", placeholder: "0", min: 0 },
      { key: "restecg", label: "Resting ECG (encoded)", step: "1", placeholder: "1", min: 0 },
      { key: "thalach", label: "Max heart rate achieved", step: "1", placeholder: "150", min: 0 },
      { key: "exang", label: "Exercise angina (0/1)", step: "1", placeholder: "0", min: 0 },
      { key: "oldpeak", label: "ST depression (oldpeak)", step: "0.1", placeholder: "1.2", min: 0 },
      { key: "slope", label: "ST slope (encoded)", step: "1", placeholder: "2", min: 0 },
      { key: "ca", label: "Major vessels (0–3)", step: "1", placeholder: "0", min: 0 },
      { key: "thal", label: "Thal code (≥ 0)", step: "1", placeholder: "2", min: 0 },
    ],
  },
  {
    id: "anemia",
    label: "Anemia",
    endpoint: "/predict/anemia",
    description:
      "Semi-synthetic CBC-style labs (training uses WHO Hb-style rules + noise). Replace with real licensed data for research.",
    features: [
      { key: "Age", label: "Age (years)", step: "1", placeholder: "40", min: 0 },
      { key: "Sex", label: "Sex (0 = female, 1 = male)", step: "1", placeholder: "0", min: 0 },
      { key: "Hemoglobin", label: "Hemoglobin (g/dL)", step: "0.01", placeholder: "13.5", min: 0 },
      { key: "RBC_count", label: "RBC count (million/μL)", step: "0.01", placeholder: "4.7", min: 0 },
      { key: "MCV", label: "MCV (fL)", step: "0.1", placeholder: "88", min: 0 },
      { key: "MCH", label: "MCH (pg)", step: "0.1", placeholder: "29", min: 0 },
      { key: "Hematocrit", label: "Hematocrit (%)", step: "0.1", placeholder: "40", min: 0 },
      { key: "RDW", label: "RDW (%)", step: "0.1", placeholder: "13", min: 0 },
      { key: "Ferritin", label: "Ferritin (ng/mL)", step: "0.1", placeholder: "80", min: 0 },
      { key: "Serum_iron", label: "Serum iron (μg/dL)", step: "0.1", placeholder: "90", min: 0 },
    ],
  },
];
