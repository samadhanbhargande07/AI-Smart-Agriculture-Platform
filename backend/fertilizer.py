
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from groq import Groq

import os
import json


# =========================================================
# LOAD ENVIRONMENT
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv(
    os.path.join(BASE_DIR, ".env")
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    tags=["Fertilizer Recommendation"]
)


# =========================================================
# GROQ CONFIGURATION
# =========================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

MODEL_NAME = "qwen/qwen3.8-27b"

client = None

if GROQ_API_KEY:

    try:

        client = Groq(
            api_key=GROQ_API_KEY
        )

        print("GROQ API KEY LOADED")

    except Exception as e:

        print("GROQ CLIENT ERROR:", str(e))

else:

    print("GROQ_API_KEY NOT FOUND")


# =========================================================
# INPUT MODEL
# =========================================================

class FertilizerInput(BaseModel):

    crop: str = Field(
        min_length=1,
        max_length=100
    )

    nitrogen: float = Field(
        ge=0
    )

    phosphorus: float = Field(
        ge=0
    )

    potassium: float = Field(
        ge=0
    )

    soil_type: str = Field(
        min_length=1,
        max_length=100
    )


# =========================================================
# JSON EXTRACTOR
# =========================================================

def extract_json(text):

    if not text:
        return None

    text = text.strip()

    # Remove Markdown code blocks

    if text.startswith("```"):

        lines = text.splitlines()

        lines = [
            line
            for line in lines
            if not line.strip().startswith("```")
        ]

        text = "\n".join(lines).strip()

    # Direct JSON parsing

    try:

        result = json.loads(text)

        if isinstance(result, dict):
            return result

    except json.JSONDecodeError:
        pass

    # Extract JSON object from response

    start = text.find("{")
    end = text.rfind("}")

    if start != -1 and end > start:

        try:

            result = json.loads(
                text[start:end + 1]
            )

            if isinstance(result, dict):
                return result

        except json.JSONDecodeError:
            pass

    return None


# =========================================================
# HOME / TEST API
# =========================================================

@router.get("/fertilizer")
def fertilizer_home():

    return {

        "success": True,

        "message": (
            "Fertilizer Recommendation API is running"
        ),

        "model": MODEL_NAME

    }


# =========================================================
# FERTILIZER RECOMMENDATION
# =========================================================

@router.post("/fertilizer")
def fertilizer(data: FertilizerInput):

    print("\n======================================")
    print("AI SMART AGRICULTURE")
    print("FERTILIZER RECOMMENDATION")
    print("======================================")

    # -----------------------------------------------------
    # CHECK API KEY
    # -----------------------------------------------------

    if client is None:

        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing or invalid."
        )

    try:

        # -------------------------------------------------
        # AI PROMPT
        # -------------------------------------------------

        prompt = f"""

You are an experienced agricultural information
assistant helping farmers in India.

Analyze the following farming information.

CROP INFORMATION:

Crop Name: {data.crop}

Nitrogen (N): {data.nitrogen}

Phosphorus (P): {data.phosphorus}

Potassium (K): {data.potassium}

Soil Type: {data.soil_type}


YOUR TASK:

Provide a practical and safe general fertilizer
recommendation based on the crop, NPK values
and soil type.


IMPORTANT RULES:

1. Consider crop nutrient requirements.

2. Consider the supplied NPK values.

3. Consider the soil type.

4. Do not assume NPK measurement units.

5. Do not classify nutrients as low, medium or high
   without knowing the measurement units and
   soil testing method.

6. Do not invent exact fertilizer quantities.

7. Exact fertilizer quantities require a proper
   soil test, crop stage and local agricultural
   recommendations.

8. Include an organic fertilizer option.

9. Explain the general application method.

10. Mention suitable application timing.

11. Explain the possible benefits of the recommendation.

12. Keep the advice practical for Indian agriculture.

13. Do not recommend mixing agricultural chemicals.

14. Do not claim that a fertilizer guarantees yield.

15. Mention that farmers should verify fertilizer
    selection and application rates with local
    agricultural experts.

16. Use simple language that farmers can understand.


RETURN FORMAT:

Return ONLY a valid JSON object.

Do not use Markdown.

Do not add text outside JSON.

Use exactly these keys:

{{
    "fertilizer": "",
    "quantity": "",
    "organic_option": "",
    "application_method": "",
    "best_time": "",
    "benefits": "",
    "farmer_advice": ""
}}

"""


        # -------------------------------------------------
        # GROQ REQUEST
        # -------------------------------------------------

        print("SENDING REQUEST TO GROQ")

        print("MODEL:", MODEL_NAME)

        response = client.chat.completions.create(

            model=MODEL_NAME,

            messages=[

                {
                    "role": "user",
                    "content": prompt
                }

            ],

            temperature=0.2,

            max_completion_tokens=1000,

            response_format={
                "type": "json_object"
            }

        )


        # -------------------------------------------------
        # GET AI RESPONSE
        # -------------------------------------------------

        if not response.choices:

            raise HTTPException(
                status_code=502,
                detail="Groq returned no response."
            )

        ai_text = (

            response
            .choices[0]
            .message
            .content

            or ""

        ).strip()


        if not ai_text:

            raise HTTPException(
                status_code=502,
                detail="Groq returned an empty response."
            )


        print("\n======================================")
        print("GROQ AI RESPONSE")
        print("======================================")

        print(ai_text)

        print("======================================")


        # -------------------------------------------------
        # PARSE JSON
        # -------------------------------------------------

        result = extract_json(
            ai_text
        )


        if not isinstance(result, dict):

            raise HTTPException(
                status_code=502,
                detail="AI returned invalid JSON."
            )


        # -------------------------------------------------
        # NORMALIZE RESULT
        # -------------------------------------------------

        result_fields = [

            "fertilizer",

            "quantity",

            "organic_option",

            "application_method",

            "best_time",

            "benefits",

            "farmer_advice"

        ]


        final_result = {}


        for field in result_fields:

            value = result.get(
                field,
                ""
            )

            if isinstance(value, (dict, list)):

                value = json.dumps(
                    value,
                    ensure_ascii=False
                )

            final_result[field] = str(
                value or ""
            )


        # -------------------------------------------------
        # FINAL RESPONSE
        # -------------------------------------------------

        print("\nFERTILIZER RECOMMENDATION SUCCESS")

        return {

            "success": True,

            "model": MODEL_NAME,

            "input": {

                "crop": data.crop,

                "nitrogen": data.nitrogen,

                "phosphorus": data.phosphorus,

                "potassium": data.potassium,

                "soil_type": data.soil_type

            },

            "result": final_result

        }


    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except HTTPException:

        raise


    except Exception as e:

        error_text = str(e)

        print("\n======================================")

        print("FERTILIZER ERROR")

        print("TYPE:", type(e).__name__)

        print("ERROR:", error_text)

        print("======================================")


        # -------------------------------------------------
        # RATE LIMIT
        # -------------------------------------------------

        if (

            "429" in error_text

            or "rate_limit" in error_text.lower()

        ):

            raise HTTPException(
                status_code=429,
                detail=(
                    "Groq rate limit reached. "
                    "Please try again later."
                )
            )


        # -------------------------------------------------
        # AUTHENTICATION ERROR
        # -------------------------------------------------

        if (

            "401" in error_text

            or "authentication" in error_text.lower()

        ):

            raise HTTPException(
                status_code=401,
                detail=(
                    "Groq API authentication failed. "
                    "Check your API key."
                )
            )


        # -------------------------------------------------
        # MODEL ERROR
        # -------------------------------------------------

        if (

            "model_not_found" in error_text.lower()

            or "does not exist" in error_text.lower()

        ):

            raise HTTPException(
                status_code=503,
                detail=(
                    "Groq model is unavailable "
                    "or account access is missing."
                )
            )


        # -------------------------------------------------
        # SERVER ERROR
        # -------------------------------------------------

        raise HTTPException(
            status_code=500,
            detail="Fertilizer recommendation failed."
        )
