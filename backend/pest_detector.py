
from ultralytics import YOLO
from PIL import Image, ImageFile
import os
import base64
import io
import torch


# =========================================================
# CONFIGURATION
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "pest_model.pt"
)

IMAGE_SIZE = 512

CONFIDENCE_THRESHOLD = 0.25

IOU_THRESHOLD = 0.45

MAX_DETECTIONS = 100

# Avoid loading incomplete images
ImageFile.LOAD_TRUNCATED_IMAGES = False


# =========================================================
# DEVICE CONFIGURATION
# =========================================================

DEVICE = 0 if torch.cuda.is_available() else "cpu"

print("==============================================")
print("AI PEST DETECTION")
print("==============================================")

if DEVICE == 0:
    print("GPU:", torch.cuda.get_device_name(0))
else:
    print("Device: CPU")


# =========================================================
# LOAD PEST MODEL
# =========================================================

model = None

try:

    if not os.path.exists(MODEL_PATH):

        print("Pest model file not found!")
        print("Expected path:", MODEL_PATH)

    else:

        model = YOLO(MODEL_PATH)

        print("Pest Detection Model Loaded Successfully")
        print("Model:", MODEL_PATH)

        print("Available Classes:", model.names)

except Exception as e:

    print("Pest Model Loading Error:", str(e))


# =========================================================
# IMAGE TO BASE64
# =========================================================

def image_to_base64(image: Image.Image):

    buffer = io.BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=90,
        optimize=True
    )

    encoded_image = base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")

    return "data:image/jpeg;base64," + encoded_image


# =========================================================
# GET CLASS NAME
# =========================================================

def get_class_name(class_id):

    if isinstance(model.names, dict):

        return model.names.get(
            class_id,
            f"Class {class_id}"
        )

    if 0 <= class_id < len(model.names):

        return model.names[class_id]

    return f"Class {class_id}"


# =========================================================
# DETECT PEST
# =========================================================

def detect_pest(image: Image.Image):

    # -----------------------------------------------------
    # MODEL CHECK
    # -----------------------------------------------------

    if model is None:

        raise RuntimeError(
            f"Pest model is not loaded. Check: {MODEL_PATH}"
        )

    # -----------------------------------------------------
    # IMAGE VALIDATION
    # -----------------------------------------------------

    if not isinstance(image, Image.Image):

        raise ValueError(
            "Invalid image. PIL Image expected."
        )

    try:

        image = image.convert("RGB")

    except Exception as e:

        raise ValueError(
            "Unable to process uploaded image: " + str(e)
        )

    width, height = image.size

    if width < 32 or height < 32:

        raise ValueError(
            "Image resolution is too small for reliable detection."
        )

    # -----------------------------------------------------
    # YOLO PREDICTION
    # -----------------------------------------------------

    try:

        results = model.predict(

            source=image,

            imgsz=IMAGE_SIZE,

            conf=CONFIDENCE_THRESHOLD,

            iou=IOU_THRESHOLD,

            max_det=MAX_DETECTIONS,

            device=DEVICE,

            augment=False,

            verbose=False

        )

    except Exception as e:

        raise RuntimeError(
            "YOLO prediction failed: " + str(e)
        )

    if not results:

        raise RuntimeError(
            "No prediction result returned by YOLO."
        )

    result = results[0]

    detections = []

    # -----------------------------------------------------
    # READ DETECTIONS
    # -----------------------------------------------------

    if result.boxes is not None:

        for box in result.boxes:

            class_id = int(
                box.cls[0].item()
            )

            confidence = float(
                box.conf[0].item()
            )

            pest_name = get_class_name(class_id)

            coordinates = (
                box.xyxy[0].tolist()
            )

            detections.append({

                "pest": pest_name,

                "class_id": class_id,

                "confidence": round(
                    confidence * 100,
                    2
                ),

                "box": {

                    "x1": round(coordinates[0], 2),

                    "y1": round(coordinates[1], 2),

                    "x2": round(coordinates[2], 2),

                    "y2": round(coordinates[3], 2)

                }

            })

    # -----------------------------------------------------
    # SORT DETECTIONS
    # -----------------------------------------------------

    detections.sort(
        key=lambda item: item["confidence"],
        reverse=True
    )

    # -----------------------------------------------------
    # DRAW DETECTION BOXES
    # -----------------------------------------------------

    annotated_image = result.plot()

    # YOLO BGR to RGB
    annotated_image = annotated_image[:, :, ::-1]

    annotated_pil = Image.fromarray(
        annotated_image
    )

    # -----------------------------------------------------
    # IMAGE BASE64
    # -----------------------------------------------------

    encoded_image = image_to_base64(
        annotated_pil
    )

    # -----------------------------------------------------
    # NO PEST DETECTED
    # -----------------------------------------------------

    if not detections:

        return {

            "detected": False,

            "pest": None,

            "confidence": 0,

            "detections": [],

            "total_detections": 0,

            "image": encoded_image

        }

    # -----------------------------------------------------
    # HIGHEST CONFIDENCE DETECTION
    # -----------------------------------------------------

    main_pest = detections[0]

    # -----------------------------------------------------
    # FINAL RESULT
    # -----------------------------------------------------

    return {

        "detected": True,

        "pest": main_pest["pest"],

        "confidence": main_pest["confidence"],

        "detections": detections,

        "total_detections": len(detections),

        "image": encoded_image

    }


# =========================================================
# MODEL STATUS
# =========================================================

def get_pest_model_status():

    return {

        "loaded": model is not None,

        "model_path": MODEL_PATH,

        "image_size": IMAGE_SIZE,

        "confidence_threshold": CONFIDENCE_THRESHOLD,

        "iou_threshold": IOU_THRESHOLD,

        "device": (
            torch.cuda.get_device_name(0)
            if torch.cuda.is_available()
            else "CPU"
        ),

        "classes": (
            model.names
            if model is not None
            else {}
        )

    }
