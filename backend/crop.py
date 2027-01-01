
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
import joblib
import numpy as np
import os
import traceback


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/crop",
    tags=["Crop Recommendation"]
)


# =========================================================
# MODEL PATH
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_DIR = os.path.join(BASE_DIR, "crop_model")

model_path = os.path.join(
    MODEL_DIR,
    "crop_model.pkl"
)

encoder_path = os.path.join(
    MODEL_DIR,
    "label_encoder.pkl"
)


# =========================================================
# LOAD MODEL
# =========================================================

model = None
label_encoder = None
model_error = None

try:

    if not os.path.exists(model_path):
        raise FileNotFoundError(
            f"Crop model not found: {model_path}"
        )

    if not os.path.exists(encoder_path):
        raise FileNotFoundError(
            f"Label encoder not found: {encoder_path}"
        )

    model = joblib.load(model_path)

    label_encoder = joblib.load(encoder_path)

    print("✅ Crop model loaded successfully")
    print("✅ Label encoder loaded successfully")

except Exception as e:

    model = None
    label_encoder = None
    model_error = str(e)

    print("❌ CROP MODEL LOADING ERROR")
    print("Error Type:", type(e).__name__)
    print("Error:", str(e))
    traceback.print_exc()


# =========================================================
# INPUT SCHEMA
# =========================================================

class CropInput(BaseModel):

    N: float = Field(ge=0, le=10000)
    P: float = Field(ge=0, le=10000)
    K: float = Field(ge=0, le=10000)

    temperature: float = Field(ge=-20, le=70)
    humidity: float = Field(ge=0, le=100)

    ph: float = Field(ge=0, le=14)
    rainfall: float = Field(ge=0, le=10000)


# =========================================================
# HOME API
# =========================================================

@router.get("/")
def crop_home():

    return {
        "success": True,
        "message": "Crop Recommendation API is running",
        "model_loaded": model is not None,
        "encoder_loaded": label_encoder is not None
    }


# =========================================================
# MODEL STATUS
# =========================================================

@router.get("/model-status")
def model_status():

    return {
        "success": model is not None and label_encoder is not None,
        "model_loaded": model is not None,
        "encoder_loaded": label_encoder is not None,
        "error": model_error
    }


# =========================================================
# CROP PREDICTION
# =========================================================

@router.post("/predict")
def predict_crop(data: CropInput):

    # -----------------------------------------------------
    # CHECK MODEL
    # -----------------------------------------------------

    if model is None or label_encoder is None:

        raise HTTPException(
            status_code=503,
            detail="Crop model is not loaded. Check model compatibility."
        )

    try:

        # -------------------------------------------------
        # PREPARE INPUT
        # -------------------------------------------------

        sample = np.array([[
            data.N,
            data.P,
            data.K,
            data.temperature,
            data.humidity,
            data.ph,
            data.rainfall
        ]], dtype=np.float64)

        if not np.isfinite(sample).all():
            raise HTTPException(
                status_code=400,
                detail="Input contains invalid numeric values"
            )

        # -------------------------------------------------
        # PREDICTION
        # -------------------------------------------------

        prediction = model.predict(sample)

        # -------------------------------------------------
        # DECODE CROP NAME
        # -------------------------------------------------

        crop = label_encoder.inverse_transform(
            np.asarray(prediction, dtype=int)
        )

        recommended_crop = str(crop[0])

        # -------------------------------------------------
        # CONFIDENCE (WHEN SUPPORTED)
        # -------------------------------------------------

        confidence = None

        if hasattr(model, "predict_proba"):

            probabilities = model.predict_proba(sample)

            confidence = round(
                float(np.max(probabilities[0])) * 100,
                2
            )

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return {

            "success": True,

            "recommended_crop": recommended_crop,

            "confidence": confidence,

            "input": {

                "N": data.N,
                "P": data.P,
                "K": data.K,

                "temperature": data.temperature,
                "humidity": data.humidity,

                "ph": data.ph,
                "rainfall": data.rainfall

            }

        }

    except HTTPException:
        raise

    except Exception as e:

        print("❌ CROP PREDICTION ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Crop prediction failed: " + str(e)
        )
