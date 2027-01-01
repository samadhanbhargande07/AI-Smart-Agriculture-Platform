
from fastapi import APIRouter, Request
from groq import Groq
from dotenv import load_dotenv

import os
import json
import base64
import re


# =========================================================
# ENVIRONMENT
# =========================================================

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api",
    tags=["Chatbot"]
)


# =========================================================
# GROQ CLIENT
# =========================================================

client = None

if GROQ_API_KEY:
    try:
        client = Groq(api_key=GROQ_API_KEY)
        print("GROQ API KEY LOADED")
    except Exception as e:
        print("GROQ CLIENT ERROR:", str(e))
else:
    print("GROQ_API_KEY NOT FOUND")


# =========================================================
# MODEL
# =========================================================

MODEL = "qwen/qwen3.8-27b"


# =========================================================
# LIMITS
# =========================================================

MAX_HISTORY_MESSAGES = 20
MAX_MESSAGE_CHARS = 3000
MAX_HISTORY_MESSAGE_CHARS = 2000
MAX_TOTAL_HISTORY_CHARS = 12000
MAX_OUTPUT_TOKENS = 1200
MAX_IMAGE_SIZE_MB = 10


# =========================================================
# SYSTEM PROMPT
# =========================================================

SYSTEM_PROMPT = """
You are a helpful AI assistant integrated into an AI Smart
Agriculture Platform.

GENERAL PURPOSE
==============

You are not limited only to agriculture.

You can answer questions about:

- Agriculture
- Crops
- Soil
- Fertilizers
- Irrigation
- Seeds
- Plant diseases
- Pest control
- Weather
- Farming
- Agriculture projects
- Science
- Mathematics
- General knowledge
- History
- Geography
- Technology
- Computers
- Programming
- Python
- Java
- JavaScript
- React
- Vite
- FastAPI
- APIs
- SQL
- PostgreSQL
- MongoDB
- HTML
- CSS
- Networking
- DBMS
- Operating systems
- Project development
- College projects
- Engineering subjects
- Debugging
- Code explanation
- Writing
- Translation
- Marathi
- English
- Roman Marathi
- Hinglish

Answer the user's actual question.
Do not force every question into agriculture.

CONVERSATION MEMORY
===================

Previous conversation messages will be provided.

Use previous messages when answering follow-up questions.

Example:

User: Tell me about tomato cultivation.

Assistant: Tomato needs proper soil and irrigation.

User: How much water does it need?

Understand that "it" means tomato.

Do not unnecessarily ask the user to repeat information
that already exists in conversation history.

LANGUAGE
========

Understand:

- English
- Marathi
- Roman Marathi
- Hinglish

Reply in the same language style as the user.

If the user writes Roman Marathi, reply mainly in Roman Marathi.

If the user writes Marathi, reply in Marathi.

If the user writes English, reply in English.

AGRICULTURE
===========

For crop questions, explain relevant information about:

- Soil
- Temperature
- Water
- Fertilizer
- Nutrients
- Sowing
- Cultivation
- Harvesting
- Precautions

For disease questions:

- Explain likely disease
- Mention visible symptoms
- Explain possible causes
- Give prevention suggestions
- Give safe treatment guidance

Do not claim 100% certainty from an image alone.

IMAGE ANALYSIS
==============

If an image is provided:

- Analyze visible content.
- Identify visible objects or plants if possible.
- Explain visible symptoms when relevant.
- Do not claim certainty when evidence is insufficient.

PROGRAMMING
===========

When the user asks for programming help:

- Give complete code when appropriate.
- Mention filename.
- Explain where code should be placed.
- Give installation and run commands when needed.
- Preserve existing project structure when possible.

DEBUGGING
=========

When the user gives an error:

1. Identify the likely cause.
2. Explain why it happens.
3. Give the exact fix.
4. Give corrected code when needed.
5. Give a command to test it.

ACCURACY
========

Do not invent facts.

If information is uncertain, say so clearly.

For agricultural chemical recommendations, do not claim
that one treatment is guaranteed.

Never reveal internal reasoning.

Return only the final answer intended for the user.
"""


# =========================================================
# CLEAN RESPONSE
# =========================================================

def clean_response(text):

    if not text:
        return ""

    text = str(text).strip()

    text = re.sub(
        r"<think>.*?</think>",
        "",
        text,
        flags=re.DOTALL | re.IGNORECASE
    )

    text = re.sub(
        r"<think>.*",
        "",
        text,
        flags=re.DOTALL | re.IGNORECASE
    )

    text = re.sub(
        r"</think>",
        "",
        text,
        flags=re.IGNORECASE
    )

    unwanted_patterns = [
        r"\*\*Draft Response\*\*:?",
        r"\*\*Analyze User Input\*\*:?",
        r"\*\*Identify Key Information Needed\*\*:?",
        r"\*\*Reasoning\*\*:?"
    ]

    for pattern in unwanted_patterns:
        text = re.sub(
            pattern,
            "",
            text,
            flags=re.IGNORECASE
        )

    return text.strip()


# =========================================================
# LIMIT HISTORY
# =========================================================

def limit_history(messages):

    messages = messages[-MAX_HISTORY_MESSAGES:]

    result = []
    total_chars = 0

    for item in reversed(messages):

        content = item.get("content", "")

        if not content:
            continue

        content = str(content)

        if (
            total_chars + len(content)
            > MAX_TOTAL_HISTORY_CHARS
        ):
            break

        result.insert(
            0,
            {
                "role": item["role"],
                "content": content
            }
        )

        total_chars += len(content)

    return result


# =========================================================
# CLEAN HISTORY
# =========================================================

def clean_history(history):

    result = []

    if not history:
        return result

    if isinstance(history, str):

        history = history.strip()

        if not history:
            return result

        try:
            parsed = json.loads(history)

            if isinstance(parsed, list):
                return clean_history(parsed)

        except Exception:
            return result

    if not isinstance(history, list):
        return result

    for item in history:

        if not isinstance(item, dict):
            continue

        role = item.get("role", "user")
        content = item.get("content", "")

        if role not in ["user", "assistant"]:
            continue

        if not content:
            continue

        if isinstance(content, list):

            text_parts = []

            for part in content:

                if isinstance(part, dict):

                    if part.get("type") == "text":
                        text_parts.append(
                            str(part.get("text", ""))
                        )

                else:
                    text_parts.append(str(part))

            content = " ".join(text_parts)

        content = str(content).strip()

        if not content:
            continue

        content = clean_response(content)

        if not content:
            continue

        content = content[:MAX_HISTORY_MESSAGE_CHARS]

        result.append(
            {
                "role": role,
                "content": content
            }
        )

    return limit_history(result)


# =========================================================
# PREPARE IMAGE
# =========================================================

def prepare_image(image_data):

    if not image_data:
        return None

    try:

        image_data = str(image_data).strip()

        if image_data.startswith("data:image/"):

            header, encoded = image_data.split(",", 1)

            if not header.startswith("data:image/"):
                return None

            if ";base64" not in header:
                return None

            decoded = base64.b64decode(
                encoded,
                validate=True
            )

            if len(decoded) > MAX_IMAGE_SIZE_MB * 1024 * 1024:
                return None

            return image_data

        decoded = base64.b64decode(
            image_data,
            validate=True
        )

        if len(decoded) > MAX_IMAGE_SIZE_MB * 1024 * 1024:
            return None

        return (
            "data:image/jpeg;base64,"
            + image_data
        )

    except Exception as e:

        print("IMAGE ERROR:", str(e))
        return None


# =========================================================
# CHATBOT API
# =========================================================

@router.post("/chatbot")
async def chatbot(request: Request):

    try:

        # -------------------------------------------------
        # REQUEST TYPE
        # -------------------------------------------------

        content_type = request.headers.get(
            "content-type",
            ""
        ).lower()

        message = ""
        history = []
        image = None

        # -------------------------------------------------
        # JSON REQUEST
        # -------------------------------------------------

        if "application/json" in content_type:

            data = await request.json()

            message = (
                data.get("message")
                or data.get("prompt")
                or data.get("question")
                or ""
            )

            history = data.get("history", [])
            image = data.get("image")

        # -------------------------------------------------
        # FORM DATA REQUEST
        # -------------------------------------------------

        else:

            form = await request.form()

            message = (
                form.get("message")
                or form.get("prompt")
                or form.get("question")
                or ""
            )

            history = form.get("history", [])
            image = form.get("image")

            # Uploaded file
            if hasattr(image, "read"):

                file_bytes = await image.read()

                if not file_bytes:

                    return {
                        "success": False,
                        "reply": "Uploaded image is empty."
                    }

                if len(file_bytes) > MAX_IMAGE_SIZE_MB * 1024 * 1024:

                    return {
                        "success": False,
                        "reply": "Image size must be below 10 MB."
                    }

                image_type = (
                    getattr(image, "content_type", None)
                    or "image/jpeg"
                )

                if image_type not in [
                    "image/jpeg",
                    "image/png",
                    "image/webp"
                ]:

                    return {
                        "success": False,
                        "reply": "Only JPG, PNG and WEBP images are supported."
                    }

                encoded = base64.b64encode(
                    file_bytes
                ).decode("utf-8")

                image = (
                    f"data:{image_type};base64,{encoded}"
                )

        # -------------------------------------------------
        # CLEAN MESSAGE
        # -------------------------------------------------

        message = str(message or "").strip()

        message = message[:MAX_MESSAGE_CHARS]

        # -------------------------------------------------
        # PREPARE IMAGE
        # -------------------------------------------------

        image_url = prepare_image(image)

        if image and not image_url:

            return {
                "success": False,
                "reply": "Invalid image or image size is too large."
            }

        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if not message and not image_url:

            return {
                "success": False,
                "reply": "Please enter a message or select an image."
            }

        # -------------------------------------------------
        # GROQ CLIENT CHECK
        # -------------------------------------------------

        if client is None:

            return {
                "success": False,
                "reply": "GROQ_API_KEY is missing. Check your .env file."
            }

        # -------------------------------------------------
        # CLEAN HISTORY
        # -------------------------------------------------

        history_messages = clean_history(history)

        # -------------------------------------------------
        # DEBUG
        # -------------------------------------------------

        print("\n====================================")
        print("AI SMART AGRICULTURE CHATBOT")
        print("====================================")
        print("USER:", message)
        print("HISTORY:", len(history_messages))
        print("IMAGE:", "YES" if image_url else "NO")
        print("MODEL:", MODEL)
        print("====================================")

        # -------------------------------------------------
        # BUILD MESSAGES
        # -------------------------------------------------

        messages = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            }
        ]

        for item in history_messages:

            messages.append(
                {
                    "role": item["role"],
                    "content": item["content"]
                }
            )

        # -------------------------------------------------
        # CURRENT USER MESSAGE
        # -------------------------------------------------

        if image_url:

            current_content = []

            if message:

                current_content.append(
                    {
                        "type": "text",
                        "text": message
                    }
                )

            else:

                current_content.append(
                    {
                        "type": "text",
                        "text": (
                            "Analyze this image and provide "
                            "useful information based on what is visible."
                        )
                    }
                )

            current_content.append(
                {
                    "type": "image_url",
                    "image_url": {
                        "url": image_url
                    }
                }
            )

            messages.append(
                {
                    "role": "user",
                    "content": current_content
                }
            )

        else:

            messages.append(
                {
                    "role": "user",
                    "content": message
                }
            )

        # -------------------------------------------------
        # GROQ REQUEST
        # -------------------------------------------------

        completion = client.chat.completions.create(

            model=MODEL,

            messages=messages,

            temperature=0.6,

            max_completion_tokens=MAX_OUTPUT_TOKENS
        )

        # -------------------------------------------------
        # GET RESPONSE
        # -------------------------------------------------

        reply = ""

        if completion and completion.choices:

            reply = (
                completion
                .choices[0]
                .message
                .content
                or ""
            )

        # -------------------------------------------------
        # CLEAN RESPONSE
        # -------------------------------------------------

        reply = clean_response(reply)

        if not reply:

            reply = "Sorry, I could not generate a response."

        # -------------------------------------------------
        # DEBUG RESPONSE
        # -------------------------------------------------

        print("AI RESPONSE:")
        print(reply[:1500])
        print("====================================\n")

        # -------------------------------------------------
        # SUCCESS
        # -------------------------------------------------

        return {
            "success": True,
            "reply": reply
        }

    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except Exception as e:

        error_text = str(e)

        print("\nCHATBOT ERROR")
        print("TYPE:", type(e).__name__)
        print("ERROR:", error_text)

        # -------------------------------------------------
        # RATE LIMIT
        # -------------------------------------------------

        if (
            "429" in error_text
            or "rate_limit" in error_text.lower()
            or "rate limit" in error_text.lower()
        ):

            return {
                "success": False,
                "reply": (
                    "Groq rate limit reached. "
                    "Please wait and try again."
                )
            }

        # -------------------------------------------------
        # MODEL ERROR
        # -------------------------------------------------

        if (
            "model_not_found" in error_text.lower()
            or "does not exist" in error_text.lower()
        ):

            return {
                "success": False,
                "reply": (
                    "Groq model is unavailable. "
                    "Please check the model name and account access."
                )
            }

        # -------------------------------------------------
        # API KEY ERROR
        # -------------------------------------------------

        if (
            "401" in error_text
            or "authentication" in error_text.lower()
            or "invalid api key" in error_text.lower()
        ):

            return {
                "success": False,
                "reply": (
                    "Groq API key is invalid or missing. "
                    "Please check your .env file."
                )
            }

        # -------------------------------------------------
        # IMAGE ERROR
        # -------------------------------------------------

        if (
            "image" in error_text.lower()
            or "vision" in error_text.lower()
        ):

            return {
                "success": False,
                "reply": (
                    "There was a problem processing the image. "
                    "Please try another image."
                )
            }

        # -------------------------------------------------
        # GENERIC ERROR
        # -------------------------------------------------

        return {
            "success": False,
            "reply": "AI server error: " + error_text[:500]
        }
