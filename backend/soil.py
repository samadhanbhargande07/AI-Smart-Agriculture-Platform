
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from groq import Groq
from dotenv import load_dotenv

import os
import json
import re


# =========================================================
# LOAD ENVIRONMENT
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api",
    tags=["Soil Analysis"]
)


# =========================================================
# GROQ CONFIGURATION
# =========================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

MODEL_NAME = "openai/gpt-oss-120b"

client = None

if GROQ_API_KEY:
    try:
        client = Groq(api_key=GROQ_API_KEY)
        print("SOIL: GROQ API KEY LOADED")
        print("SOIL: MODEL =", MODEL_NAME)

    except Exception as e:
        print("SOIL GROQ CLIENT ERROR:", str(e))

else:
    print("SOIL: GROQ_API_KEY NOT FOUND")


# =========================================================
# INPUT MODEL
# =========================================================

class SoilInput(BaseModel):

    nitrogen: float = Field(ge=0, le=100000)
    phosphorus: float = Field(ge=0, le=100000)
    potassium: float = Field(ge=0, le=100000)

    ph: float = Field(ge=0, le=14)
    moisture: float = Field(ge=0, le=100)
    temperature: float = Field(ge=-20, le=70)

    crop: str = Field(min_length=2, max_length=100)


# =========================================================
# JSON EXTRACTION
# =========================================================

def extract_json(text):

    text = text.strip()

    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)

    try:
        result = json.loads(text)

        if isinstance(result, dict):
            return result

    except json.JSONDecodeError:
        pass

    match = re.search(r"\{.*\}", text, re.DOTALL)

    if match:

        result = json.loads(match.group())

        if isinstance(result, dict):
            return result

    raise ValueError("AI returned invalid JSON")


# =========================================================
# SOIL ANALYSIS API
# =========================================================

@router.post("/soil")
def soil_analysis(data: SoilInput):

    # -----------------------------------------------------
    # CHECK API KEY
    # -----------------------------------------------------

    if client is None:

        raise HTTPException(
            status_code=503,
            detail="Groq API is not configured. Check GROQ_API_KEY in .env"
        )

    try:

        # =================================================
        # AI PROMPT
        # =================================================

        prompt = f"""
You are an agricultural soil information assistant
specializing in Indian farming.

Analyze the following soil information.

CROP: {data.crop}

NITROGEN: {data.nitrogen} ppm
PHOSPHORUS: {data.phosphorus} ppm
POTASSIUM: {data.potassium} ppm

SOIL PH: {data.ph}
SOIL MOISTURE: {data.moisture}%
TEMPERATURE: {data.temperature} Celsius

Instructions:

1. Explain soil condition in simple English.
2. Consider the selected crop.
3. Explain possible nutrient concerns.
4. Do not claim nutrient deficiency with certainty
   because soil test methods and units can vary.
5. Do not invent exact fertilizer application doses.
6. Mention that fertilizer decisions should be based
   on a proper soil test and local agricultural advice.
7. Give practical soil improvement suggestions.
8. Give recommendations suitable for Indian farmers.

Return ONLY valid JSON using exactly this structure:

{{
    "status": "Good / Moderate / Poor",
    "crop": "{data.crop}",
    "nitrogen": "value and brief interpretation",
    "phosphorus": "value and brief interpretation",
    "potassium": "value and brief interpretation",
    "ph": "value and brief interpretation",
    "moisture": "value and brief interpretation",
    "temperature": "value and brief interpretation",
    "nutrient_deficiency": "Possible nutrient concerns",
    "fertilizer_recommendation": "General fertilizer guidance",
    "organic_solution": "Organic soil improvement suggestions",
    "improvement_tips": [
        "Tip 1",
        "Tip 2",
        "Tip 3"
    ],
    "recommendation": "Overall soil analysis and advice"
}}

Do not include Markdown.
Do not include code fences.
Return only JSON.
"""

        # =================================================
        # GROQ REQUEST
        # =================================================

        response = client.chat.completions.create(

            model=MODEL_NAME,

            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a careful agricultural soil "
                        "analysis assistant. Return valid JSON only."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],

            temperature=0.2,

            max_completion_tokens=1500,

            response_format={
                "type": "json_object"
            }
        )

        # =================================================
        # AI RESPONSE
        # =================================================

        ai_text = response.choices[0].message.content

        if not ai_text:

            raise ValueError(
                "Empty response received from Groq AI"
            )

        result = extract_json(ai_text)

        # =================================================
        # VALIDATE AI RESULT
        # =================================================

        required_fields = [
            "status",
            "crop",
            "nitrogen",
            "phosphorus",
            "potassium",
            "ph",
            "moisture",
            "temperature",
            "nutrient_deficiency",
            "fertilizer_recommendation",
            "organic_solution",
            "improvement_tips",
            "recommendation"
        ]

        for field in required_fields:

            if field not in result:

                result[field] = (
                    [] if field == "improvement_tips" else ""
                )

        if not isinstance(result["improvement_tips"], list):

            result["improvement_tips"] = [
                str(result["improvement_tips"])
            ]

        # =================================================
        # FINAL RESPONSE
        # =================================================

        return {
            "success": True,
            "message": "Soil analysis completed successfully",
            "model": MODEL_NAME,
            "result": result
        }

    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except Exception as e:

        error_name = type(e).__name__

        print("================================")
        print("SOIL ANALYSIS ERROR")
        print("Error Type:", error_name)
        print("Error:", str(e))
        print("================================")

        if isinstance(e, HTTPException):
            raise e

        if error_name == "AuthenticationError":

            raise HTTPException(
                status_code=401,
                detail="Groq API authentication failed. Check API key."
            )

        if error_name == "NotFoundError":

            raise HTTPException(
                status_code=502,
                detail=(
                    "Groq model not found. "
                    "Check MODEL_NAME and model access."
                )
            )

        if error_name == "RateLimitError":

            raise HTTPException(
                status_code=429,
                detail="Groq API rate limit reached. Try again later."
            )

        if error_name == "APIConnectionError":

            raise HTTPException(
                status_code=503,
                detail="Unable to connect to Groq API."
            )

        raise HTTPException(
            status_code=500,
            detail="Soil analysis failed: " + str(e)
        )


# =========================================================
# TEST ROUTE
# =========================================================

@router.get("/soil")
def soil_home():

    return {
        "success": True,
        "message": "AI Soil Analysis API is running",
        "endpoint": "/api/soil",
        "method": "POST",
        "model": MODEL_NAME
    }
