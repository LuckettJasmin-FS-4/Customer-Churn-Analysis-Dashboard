import pandas as pd
from pydantic import BaseModel, Field
from typing import Literal
from fastapi import FastAPI
import joblib
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
import httpx

# Create the ChurnIQ API application
app = FastAPI(
    title="ChurnIQ API",
    description="Customer Retention Intelligence Platform",
    version="1.0.0",
)

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Locate the saved machine learning model
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "ml" / "models" / "churniq_model.joblib"

# Load the trained model and prediction settings
artifact = joblib.load(MODEL_PATH)

model = artifact["model"]
threshold = artifact["threshold"]
features = artifact["features"]

print("ChurnIQ machine learning model loaded successfully!")

# Define the customer information required for predictions

class CustomerData(BaseModel):
    contract_type: Literal[
        "Month-to-Month",
        "One Year",
        "Two Year"
    ]
    tenure_months: int = Field(ge=0)
    support_tickets: int = Field(ge=0)
    satisfaction_score: float = Field(ge=0, le=5)


# Define the information Meep receives
class MeepChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


# Health-check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "ChurnIQ",
        "message": "ChurnIQ API is running successfully",
    }

# Predict customer churn risk
@app.post("/predict")
def predict_churn(customer: CustomerData):
    # Convert customer information into a DataFrame
    customer_df = pd.DataFrame([customer.model_dump()])

    # Calculate churn probability
    churn_probability = float(
        model.predict_proba(customer_df[features])[0][1]
    )

    # Classify customer using our selected threshold
    is_at_risk = churn_probability >= threshold

    return {
        "churn_probability": round(churn_probability, 4),
        "churn_risk_percent": round(churn_probability * 100, 2),
        "prediction": "At Risk" if is_at_risk else "Not At Risk",
        "threshold": threshold,
    }

# Meep's conversational AI endpoint
@app.post("/chat")
async def chat_with_meep(request: MeepChatRequest):
    ollama_url = "http://127.0.0.1:11434/api/chat"

    payload = {
        "model": "meep",
        "messages": [
            {
                "role": "user",
                "content": request.message,
            }
        ],
        "stream": False,
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                ollama_url,
                json=payload,
            )
            response.raise_for_status()

        data = response.json()

        return {
            "assistant": "Meep",
            "response": data["message"]["content"],
        }

    except httpx.HTTPError as error:
        print(f"Meep connection error: {error}")

        return {
            "assistant": "Meep",
            "response": (
                "Meep meep! 💜 I'm having a little trouble "
                "connecting to my AI brain right now. "
                "Please try again in a moment!"
            ),
        }
