
from fastapi import APIRouter, UploadFile, File, HTTPException
from dotenv import load_dotenv
from groq import Groq

import os
import base64
import json
import uuid


# =========================================================
# ENVIRONMENT
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv(os.path.join(BASE_DIR, ".env"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api",
    tags=["Disease Detection"]
)


# =========================================================
# GROQ CLIENT
# =========================================================

groq_client = None

if GROQ_API_KEY:

    try:
        groq_client = Groq(api_key=GROQ_API_KEY)
        print("GROQ API KEY LOADED")

    except Exception as e:
        print("GROQ CLIENT ERROR:", str(e))

else:
    print("GROQ_API_KEY NOT FOUND")


# =========================================================
# GROQ MODEL
# =========================================================

MODEL_NAME = "qwen/qwen3.8-27b"


# =========================================================
# UPLOAD CONFIGURATION
# =========================================================

UPLOAD_FOLDER = os.path.join(
    BASE_DIR,
    "uploads"
)

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)

MAX_FILE_SIZE = 20 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
}


# =========================================================
# JSON EXTRACTOR
# =========================================================

def extract_json(text):

    if not text:
        return None

    text = str(text).strip()

    # Remove Markdown code fences
    if text.startswith("```"):

        lines = text.splitlines()

        lines = [
            line for line in lines
            if not line.strip().startswith("```")
        ]

        text = "\n".join(lines).strip()

    # Direct JSON
    try:

        result = json.loads(text)

        if isinstance(result, dict):
            return result

    except json.JSONDecodeError:
        pass

    # Find JSON object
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
# SAFE STRING
# =========================================================

def safe_string(value, default=""):

    if value is None:
        return default

    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)

    return str(value).strip()


# =========================================================
# SAFE LIST
# =========================================================

def safe_list(value):

    if value is None:
        return []

    if isinstance(value, list):

        return [
            str(item).strip()
            for item in value
            if str(item).strip()
        ]

    if isinstance(value, str):

        value = value.strip()

        if not value:
            return []

        return [value]

    return [str(value)]


# =========================================================
# HOME / TEST API
# =========================================================

@router.get("/disease")
def disease_home():

    return {
        "success": True,
        "message": "Disease Detection API is running",
        "endpoint": "/api/disease",
        "model": MODEL_NAME
    }


# =========================================================
# DISEASE DETECTION
# =========================================================

@router.post("/disease")
async def predict_disease(
    file: UploadFile = File(...)
):

    print("\n======================================")
    print("AI SMART AGRICULTURE - DISEASE DETECTION")
    print("======================================")

    # -----------------------------------------------------
    # CHECK GROQ CLIENT
    # -----------------------------------------------------

    if groq_client is None:

        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing or invalid."
        )

    # -----------------------------------------------------
    # CHECK FILE
    # -----------------------------------------------------

    if not file.filename:

        raise HTTPException(
            status_code=400,
            detail="Please select a plant image."
        )

    print("FILE:", file.filename)
    print("CONTENT TYPE:", file.content_type)

    # -----------------------------------------------------
    # CHECK IMAGE TYPE
    # -----------------------------------------------------

    if file.content_type not in ALLOWED_TYPES:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed."
        )

    # -----------------------------------------------------
    # READ IMAGE
    # -----------------------------------------------------

    file_bytes = await file.read()

    if not file_bytes:

        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    # -----------------------------------------------------
    # CHECK IMAGE SIZE
    # -----------------------------------------------------

    if len(file_bytes) > MAX_FILE_SIZE:

        raise HTTPException(
            status_code=400,
            detail="Image size must be below 20 MB."
        )

    # -----------------------------------------------------
    # SAVE IMAGE
    # -----------------------------------------------------

    extension = ALLOWED_TYPES[file.content_type]

    unique_name = (
        f"{uuid.uuid4().hex}.{extension}"
    )

    saved_filepath = os.path.join(
        UPLOAD_FOLDER,
        unique_name
    )

    try:

        with open(saved_filepath, "wb") as buffer:
            buffer.write(file_bytes)

    except OSError:

        raise HTTPException(
            status_code=500,
            detail="Unable to save uploaded image."
        )

    print("IMAGE SAVED:", saved_filepath)

    # -----------------------------------------------------
    # BASE64 IMAGE
    # -----------------------------------------------------

    base64_image = base64.b64encode(
        file_bytes
    ).decode("utf-8")

    mime_type = file.content_type

    image_data_url = (
        f"data:{mime_type};base64,{base64_image}"
    )

    # -----------------------------------------------------
    # AI PROMPT
    # -----------------------------------------------------

    prompt = """
You are an AI plant disease detection assistant
for an Indian agriculture application.

Analyze the uploaded plant image carefully.

The image may contain:
- Plant leaf
- Fruit
- Complete plant
- Crop
- Multiple plant parts

Your task is to identify the plant and determine
whether a visible disease may be present.

IMPORTANT RULES:

1. Do not assume every image has a disease.

2. If the plant looks healthy:
   status = "Healthy"
   disease = "Healthy"

3. If visible disease symptoms are present:
   status = "Diseased"

4. If the image is unclear, unrelated, or the plant
   cannot be identified reliably:
   status = "Unknown"
   disease = "Unknown"
   plant = "Unknown"

5. Use only visible evidence.

6. Do not invent a disease.

7. Confidence must be a number from 0 to 100.
   It represents visual confidence, not laboratory
   confirmation.

8. Do not provide exact chemical doses.

9. Do not claim that a treatment is guaranteed.

10. Do not recommend mixing chemicals.

11. For treatment, provide general and safe guidance.
    Recommend checking with a local agriculture expert
    before using any crop-protection product.

12. Return only valid JSON.

Use exactly this structure:

{
    "success": true,
    "plant": "plant name",
    "disease": "disease name",
    "status": "Healthy",
    "confidence": 0,
    "cause": "",
    "symptoms": [],
    "treatment": [],
    "medicine": [],
    "fertilizer": "",
    "prevention": [],
    "farmer_advice": ""
}

STATUS RULES:

Only use:

"Healthy"
"Diseased"
"Unknown"

FOR HEALTHY:

- plant: detected plant name
- disease: Healthy
- status: Healthy
- cause: No visible disease detected.
- symptoms: []
- treatment: []
- medicine: []
- prevention: []
- farmer_advice: practical crop-care advice.

FOR UNKNOWN:

- plant: Unknown
- disease: Unknown
- status: Unknown
- confidence: low value
- cause: Insufficient visual evidence.
- symptoms: []
- treatment: []
- medicine: []
- fertilizer: ""
- prevention: []
- farmer_advice: Ask the user to upload a clear plant image.

FOR DISEASED:

Identify the most likely visible disease.

Include:
- Possible cause
- Visible symptoms
- General treatment guidance
- Appropriate treatment category
- Fertilizer guidance if relevant
- Prevention
- Practical farmer advice

Do not provide unsupported chemical doses.

Return JSON only.
"""

    # -----------------------------------------------------
    # SEND REQUEST TO GROQ
    # -----------------------------------------------------

    try:

        print("SENDING IMAGE TO GROQ")
        print("MODEL:", MODEL_NAME)

        response = groq_client.chat.completions.create(

            model=MODEL_NAME,

            messages=[
                {
                    "role": "user",

                    "content": [
                        {
                            "type": "text",
                            "text": prompt
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": image_data_url
                            }
                        }
                    ]
                }
            ],

            temperature=0,

            max_completion_tokens=1200,

            response_format={
                "type": "json_object"
            },

            stream=False
        )

        # -------------------------------------------------
        # CHECK RESPONSE
        # -------------------------------------------------

        if not response or not response.choices:

            raise HTTPException(
                status_code=502,
                detail="Groq returned an empty response."
            )

        ai_text = (
            response.choices[0].message.content
            or ""
        ).strip()

        if not ai_text:

            raise HTTPException(
                status_code=502,
                detail="Groq returned empty content."
            )

        print("\nGROQ RESPONSE:")
        print(ai_text)

        # -------------------------------------------------
        # PARSE JSON
        # -------------------------------------------------

        ai_result = extract_json(ai_text)

        if ai_result is None:

            return {
                "success": False,
                "unknown": True,
                "plant": "Unknown",
                "disease": "Unknown",
                "status": "Unknown",
                "confidence": 0,
                "message": (
                    "AI could not reliably analyze this image. "
                    "Please upload a clear plant image."
                ),
                "ai_result": {
                    "name": "Unknown",
                    "plant": "Unknown",
                    "cause": "Insufficient visual evidence.",
                    "symptoms": [],
                    "treatment": [],
                    "medicine": [],
                    "fertilizer": "",
                    "prevention": [],
                    "farmer_advice": (
                        "Please upload a clear image of the plant."
                    )
                }
            }

        # -------------------------------------------------
        # PLANT
        # -------------------------------------------------

        plant = safe_string(
            ai_result.get("plant"),
            "Unknown"
        )

        # -------------------------------------------------
        # DISEASE
        # -------------------------------------------------

        disease = safe_string(
            ai_result.get("disease"),
            "Unknown"
        )

        # -------------------------------------------------
        # STATUS
        # -------------------------------------------------

        status = safe_string(
            ai_result.get("status"),
            "Unknown"
        )

        status_lower = status.lower()

        if status_lower == "healthy":
            status = "Healthy"

        elif status_lower == "diseased":
            status = "Diseased"

        else:
            status = "Unknown"

        # -------------------------------------------------
        # CONFIDENCE
        # -------------------------------------------------

        try:

            confidence = float(
                ai_result.get("confidence", 0)
            )

        except (ValueError, TypeError):
            confidence = 0

        confidence = max(
            0,
            min(100, confidence)
        )

        confidence = round(confidence, 2)

        # -------------------------------------------------
        # OTHER FIELDS
        # -------------------------------------------------

        cause = safe_string(
            ai_result.get("cause", "")
        )

        symptoms = safe_list(
            ai_result.get("symptoms", [])
        )

        treatment = safe_list(
            ai_result.get("treatment", [])
        )

        medicine = safe_list(
            ai_result.get("medicine", [])
        )

        fertilizer = safe_string(
            ai_result.get("fertilizer", "")
        )

        prevention = safe_list(
            ai_result.get("prevention", [])
        )

        farmer_advice = safe_string(
            ai_result.get("farmer_advice", "")
        )

        # -------------------------------------------------
        # HEALTHY NORMALIZATION
        # -------------------------------------------------

        if status == "Healthy":

            disease = "Healthy"

            if not cause:
                cause = "No visible disease detected."

        # -------------------------------------------------
        # UNKNOWN NORMALIZATION
        # -------------------------------------------------

        if status == "Unknown":

            plant = "Unknown"
            disease = "Unknown"

            if not cause:
                cause = "Insufficient visual evidence."

            if not farmer_advice:

                farmer_advice = (
                    "Please upload a clear image "
                    "of the plant or leaf."
                )

        # -------------------------------------------------
        # FINAL RESULT
        # -------------------------------------------------

        result = {

            "success": True,

            "unknown": status == "Unknown",

            "plant": plant,

            "disease": disease,

            "status": status,

            "confidence": confidence,

            "ai_result": {

                "name": disease,

                "plant": plant,

                "cause": cause,

                "symptoms": symptoms,

                "treatment": treatment,

                "medicine": medicine,

                "fertilizer": fertilizer,

                "prevention": prevention,

                "farmer_advice": farmer_advice
            }
        }

        # -------------------------------------------------
        # TERMINAL RESULT
        # -------------------------------------------------

        print("\n======================================")
        print("FINAL DISEASE RESULT")
        print("======================================")

        print("PLANT:", plant)
        print("DISEASE:", disease)
        print("STATUS:", status)
        print("CONFIDENCE:", confidence)

        print("======================================")

        return result

    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except HTTPException:
        raise

    except Exception as e:

        error_text = str(e)

        print("\nDISEASE DETECTION ERROR")
        print("TYPE:", type(e).__name__)
        print("ERROR:", error_text)

        if (
            "429" in error_text
            or "rate_limit" in error_text.lower()
        ):

            raise HTTPException(
                status_code=429,
                detail="Groq rate limit reached. Please try again later."
            )

        if (
            "401" in error_text
            or "authentication" in error_text.lower()
        ):

            raise HTTPException(
                status_code=401,
                detail="Groq API authentication failed."
            )

        if (
            "model_not_found" in error_text.lower()
            or "does not exist" in error_text.lower()
        ):

            raise HTTPException(
                status_code=503,
                detail="Groq model is unavailable or account access is missing."
            )

        raise HTTPException(
            status_code=500,
            detail="Disease prediction failed. Check backend terminal."
        )
