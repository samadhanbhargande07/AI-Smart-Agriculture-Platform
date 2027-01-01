from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image
import io

from pest_detector import detect_pest


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/pest",
    tags=["Pest Detection"]
)


# =========================================================
# PEST INFORMATION
# =========================================================

PEST_INFO = {

    "Beetles": {
        "severity": "Moderate",
        "damage": (
            "Beetles may damage leaves, stems and young plant parts. "
            "Heavy infestation can reduce plant growth and crop yield."
        ),
        "prevention": (
            "Regularly inspect plants, remove visible beetles manually, "
            "keep the field clean and use suitable biological or "
            "recommended pest-control methods when required."
        )
    },

    "Caterpillars": {
        "severity": "High",
        "damage": (
            "Caterpillars feed on leaves and can create holes or "
            "significant leaf damage. Severe infestation may affect "
            "plant growth."
        ),
        "prevention": (
            "Inspect leaves regularly, remove caterpillars and eggs, "
            "maintain field sanitation and use suitable biological "
            "control methods when required."
        )
    },

    "Aphids": {
        "severity": "Moderate",
        "damage": (
            "Aphids suck plant sap and may cause curling, yellowing "
            "and weak plant growth."
        ),
        "prevention": (
            "Monitor the underside of leaves, encourage beneficial "
            "insects and maintain proper field sanitation."
        )
    },

    "Grasshoppers": {
        "severity": "High",
        "damage": (
            "Grasshoppers feed on leaves and young plant parts and "
            "can cause considerable crop damage during heavy infestation."
        ),
        "prevention": (
            "Regularly monitor the field, remove weeds around the crop "
            "and use appropriate pest-management practices."
        )
    },

    "Weevils": {
        "severity": "Moderate",
        "damage": (
            "Weevils can damage leaves, stems, seeds or developing "
            "plant parts depending on the species."
        ),
        "prevention": (
            "Inspect plants regularly, remove affected parts and "
            "maintain good field hygiene."
        )
    }

}


# =========================================================
# GET PEST INFORMATION
# =========================================================

def get_pest_info(pest_name):

    if not pest_name:
        return {
            "severity": "None",
            "damage": "No pest detected.",
            "prevention": "Continue regular crop monitoring."
        }

    # Exact match
    if pest_name in PEST_INFO:
        return PEST_INFO[pest_name]

    # Case-insensitive match
    for name, info in PEST_INFO.items():

        if name.lower() == pest_name.lower():
            return info

    # Unknown pest
    return {
        "severity": "Moderate",
        "damage": (
            f"{pest_name} was detected in the crop image. "
            "Monitor the affected plants for visible damage."
        ),
        "prevention": (
            "Regularly inspect the crop and maintain good field "
            "sanitation. Use appropriate pest-management practices "
            "after confirming the pest."
        )
    }


# =========================================================
# DETECT PEST API
# =========================================================

@router.post("/detect")
async def detect_pest_api(
    file: UploadFile = File(...)
):

    try:

        # -------------------------------------------------
        # CHECK FILE
        # -------------------------------------------------

        if not file.content_type:

            raise HTTPException(
                status_code=400,
                detail="File type not detected."
            )


        if not file.content_type.startswith("image/"):

            raise HTTPException(
                status_code=400,
                detail="Please upload an image file."
            )


        # -------------------------------------------------
        # READ FILE
        # -------------------------------------------------

        contents = await file.read()


        if not contents:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )


        # -------------------------------------------------
        # OPEN IMAGE
        # -------------------------------------------------

        try:

            image = Image.open(
                io.BytesIO(contents)
            ).convert("RGB")

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid image file."
            )


        # -------------------------------------------------
        # AI DETECTION
        # -------------------------------------------------

        result = detect_pest(image)


        # -------------------------------------------------
        # PEST INFORMATION
        # -------------------------------------------------

        pest_info = get_pest_info(
            result["pest"]
        )


        # -------------------------------------------------
        # FINAL RESPONSE
        # -------------------------------------------------

        return {

            "success": True,

            "detected": result["detected"],

            "pest": result["pest"],

            "confidence": result["confidence"],

            "detections": result["detections"],

            "total_detections":
                result["total_detections"],

            "severity":
                pest_info["severity"],

            "damage":
                pest_info["damage"],

            "prevention":
                pest_info["prevention"],

            "image":
                result["image"]
        }


    # =====================================================
    # HTTP ERROR
    # =====================================================

    except HTTPException:

        raise


    # =====================================================
    # OTHER ERROR
    # =====================================================

    except Exception as e:

        print(
            "❌ Pest Detection Error:",
            str(e)
        )

        raise HTTPException(

            status_code=500,

            detail=(
                "Pest detection failed: "
                + str(e)
            )
        )