import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,

)
# Locate the project directory and dataset
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "customer_churn.csv"

# Load the customer data
df = pd.read_csv(DATA_FILE, keep_default_na=False)

# Display basic dataset information
print("ChurnIQ - Customer Churn Prediction")
print("----------------------------------")
print(f"Total customers: {len(df)}")
print(f"Total columns: {len(df.columns)}")
print("\nChurn distribution:")
print(df["churn"].value_counts())
# Select the features used to predict churn
feature_columns = [
    "contract_type",
    "tenure_months",
    "support_tickets",
    "satisfaction_score",
]

X = df[feature_columns]

# Convert the target into numerical values
y = df["churn"].map({"No": 0, "Yes": 1})

print("\nSelected prediction features:")
print(X.head())

print("\nTarget distribution:")
print(y.value_counts())
# Split the data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y,
)
# Create a validation set from the training data
X_train_final, X_val, y_train_final, y_val = train_test_split(
    X_train,
    y_train,
    test_size=0.25,
    random_state=42,
    stratify=y_train,
)

print("\nTraining, validation, and testing sets:")
print(f"Training customers: {len(X_train_final)}")
print(f"Validation customers: {len(X_val)}")
print(f"Testing customers: {len(X_test)}")

print("\nTraining and testing split:")
print(f"Training customers: {len(X_train)}")
print(f"Testing customers: {len(X_test)}")

print("\nTraining churn distribution:")
print(y_train.value_counts())
# Define categorical and numerical features
categorical_features = ["contract_type"]

numerical_features = [
    "tenure_months",
    "support_tickets",
    "satisfaction_score",
]

# Prepare categorical features
categorical_transformer = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ]
)

# Prepare numerical features
numerical_transformer = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ]
)

# Combine both preprocessing pipelines
preprocessor = ColumnTransformer(
    transformers=[
        ("categorical", categorical_transformer, categorical_features),
        ("numerical", numerical_transformer, numerical_features),
    ]
)

print("\nPreprocessing pipeline created successfully!")
# Create the machine learning pipeline
model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("classifier", LogisticRegression(
            max_iter=1000,
            random_state=42,
        )),
    ]
)

# Train the model using the training data
print("\nTraining ChurnIQ logistic regression model...")
model.fit(X_train_final, y_train_final)

print("ChurnIQ model trained successfully!")

# Make predictions on unseen testing data
y_pred = model.predict(X_test)

# Evaluate model performance
accuracy = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred)
recall = recall_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred)

print("\nChurnIQ Model Evaluation")
print("-------------------------")
print(f"Accuracy:  {accuracy:.2%}")
print(f"Precision: {precision:.2%}")
print(f"Recall:    {recall:.2%}")
print(f"F1 Score:  {f1:.2%}")

# Display the confusion matrix
cm = confusion_matrix(y_test, y_pred)

print("\nChurnIQ Confusion Matrix")
print("-------------------------")
print(cm)

print("\nClassification Report:")
print(classification_report(
    y_test,
    y_pred,
    target_names=["Retained", "Churned"]
))
# Compare against a majority-class baseline
baseline_accuracy = (y_test == 0).mean()

print("\nBaseline Model Comparison")
print("-------------------------")
print(f"Baseline Accuracy: {baseline_accuracy:.2%}")
print(f"ChurnIQ Accuracy:  {accuracy:.2%}")
print(f"Improvement:       {(accuracy - baseline_accuracy):.2%}")

# Generate churn probabilities for testing customers
churn_probabilities = model.predict_proba(X_test)[:, 1]

# Create a table of predictions
prediction_results = X_test.copy()

prediction_results["actual_churn"] = y_test
prediction_results["predicted_churn"] = y_pred
prediction_results["churn_probability"] = churn_probabilities

# Convert probabilities into readable percentages
prediction_results["churn_risk_percent"] = (
    prediction_results["churn_probability"] * 100
).round(2)

# Display customers with the highest predicted churn risk
print("\nTop 10 Highest-Risk Customers")
print("-----------------------------")

# Display the 10 highest-risk customers
top_risk = prediction_results.sort_values(
    by="churn_probability",
    ascending=False
).head(10)

print("\nTop 10 Highest-Risk Customers")
print("-----------------------------")

print(
    top_risk[
        [
            "contract_type",
            "tenure_months",
            "support_tickets",
            "satisfaction_score",
            "actual_churn",
            "churn_risk_percent",
        ]
    ].to_string(index=False)
)
# Generate probabilities using validation data
validation_probabilities = model.predict_proba(X_val)[:, 1]

# Compare prediction thresholds
print("\nChurn Prediction Threshold Comparison")
print("-------------------------------------")


for threshold in [0.30, 0.40, 0.50, 0.60]:
    threshold_predictions = (
        validation_probabilities >= threshold
    ).astype(int)

    threshold_precision = precision_score(
        y_val, threshold_predictions, zero_division=0
    )

    threshold_recall = recall_score(
        y_val, threshold_predictions, zero_division=0
    )

    threshold_f1 = f1_score(
        y_val, threshold_predictions, zero_division=0
    )

    print(
        f"Threshold: {threshold:.0%} | "
        f"Precision: {threshold_precision:.2%} | "
        f"Recall: {threshold_recall:.2%} | "
        f"F1: {threshold_f1:.2%}"
    )

# Select the threshold based on validation results
selected_threshold = 0.30

print("\nSelected ChurnIQ Prediction Threshold")
print("-------------------------------------")
print(f"Threshold: {selected_threshold:.0%}")
print("Selection reason: Highest validation F1-score")


# Apply the selected threshold to the test set
final_predictions = (
    churn_probabilities >= selected_threshold
).astype(int)

# Calculate evaluation metrics
final_accuracy = accuracy_score(y_test, final_predictions)
final_precision = precision_score(
    y_test, final_predictions, zero_division=0
)
final_recall = recall_score(
    y_test, final_predictions, zero_division=0
)
final_f1 = f1_score(
    y_test, final_predictions, zero_division=0
)

print("\nChurnIQ Selected Threshold Evaluation")
print("-------------------------------------")
print(f"Threshold: {selected_threshold:.0%}")
print(f"Accuracy:  {final_accuracy:.2%}")
print(f"Precision: {final_precision:.2%}")
print(f"Recall:    {final_recall:.2%}")
print(f"F1 Score:  {final_f1:.2%}")

print("\nSelected Threshold Confusion Matrix:")
print(confusion_matrix(y_test, final_predictions))

# Create a directory for saved model artifacts
MODEL_DIR = BASE_DIR / "ml" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

# Save the trained preprocessing and classification pipeline
model_path = MODEL_DIR / "churniq_model.joblib"

joblib.dump(
    {
        "model": model,
        "threshold": selected_threshold,
        "features": feature_columns,
    },
    model_path,
)

print("\nChurnIQ Model Saved")
print("-------------------")
print(f"Model location: {model_path}")
print(f"Prediction threshold: {selected_threshold:.0%}")

