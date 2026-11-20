import pandas as pd
import joblib
from pathlib import Path

# Locate the saved ChurnIQ model
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "ml" / "models" / "churniq_model.joblib"

# Load the saved model and settings
artifact = joblib.load(MODEL_PATH)

model = artifact["model"]
threshold = artifact["threshold"]
features = artifact["features"]

print("ChurnIQ Saved Model Verification")
print("--------------------------------")
print("Model loaded successfully!")
print(f"Prediction threshold: {threshold:.0%}")
print(f"Required features: {features}")

# Create a sample customer
customer = pd.DataFrame([
    {
        "contract_type": "Month-to-Month",
        "tenure_months": 5,
        "support_tickets": 4,
        "satisfaction_score": 2.0,
    }
])

# Predict the customer's probability of churn
churn_probability = model.predict_proba(
    customer[features]
)[0][1]

# Apply our selected threshold
predicted_churn = churn_probability >= threshold

print("\nChurnIQ Customer Prediction")
print("---------------------------")
print(f"Churn probability: {churn_probability:.2%}")
print(f"Prediction threshold: {threshold:.0%}")
print(
    f"Prediction: {'At Risk' if predicted_churn else 'Not At Risk'}"
)
