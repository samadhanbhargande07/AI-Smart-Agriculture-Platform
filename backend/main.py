
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


# =========================================================
# IMPORT ROUTERS
# =========================================================

from auth import router as auth_router
from crop import router as crop_router
from disease import router as disease_router
from fertilizer import router as fertilizer_router
from weather import router as weather_router
from market import router as market_router
from chatbot import router as chatbot_router
from soil import router as soil_router
from user_profile import router as profile_router
from pest import router as pest_router


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="AI Smart Agriculture Platform",
    version="1.0.0",
    description=(
        "AI Smart Agriculture Platform with "
        "Crop Recommendation, Disease Detection, "
        "Pest Detection, Soil Analysis, Fertilizer, "
        "Weather, Market and AI Chatbot."
    )
)


# =========================================================
# CORS CONFIGURATION
# =========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"]
)


# =========================================================
# AUTHENTICATION ROUTER
# =========================================================
# auth.py already contains /api/auth

app.include_router(auth_router)

print("✅ Authentication Router Loaded")


# =========================================================
# CROP RECOMMENDATION ROUTER
# =========================================================
# crop.py contains /crop
# Final endpoint: /api/crop/...

app.include_router(
    crop_router,
    prefix="/api"
)

print("✅ Crop Recommendation Router Loaded")


# =========================================================
# DISEASE DETECTION ROUTER
# =========================================================
# disease.py already contains prefix="/api"
# Final endpoint: /api/disease

app.include_router(disease_router)

print("✅ Disease Detection Router Loaded")


# =========================================================
# FERTILIZER RECOMMENDATION ROUTER
# =========================================================
# fertilizer.py contains /fertilizer
# Final endpoint: /api/fertilizer

app.include_router(
    fertilizer_router,
    prefix="/api"
)

print("✅ Fertilizer Router Loaded")


# =========================================================
# WEATHER ROUTER
# =========================================================
# weather.py already contains prefix="/api"
# Final endpoint: /api/weather/{city}

app.include_router(weather_router)

print("✅ Weather Router Loaded")


# =========================================================
# MARKET ROUTER
# =========================================================
# market.py contains /market
# Final endpoints:
# /api/market
# /api/market/data

app.include_router(
    market_router,
    prefix="/api"
)

print("✅ Market Router Loaded")


# =========================================================
# AI CHATBOT ROUTER
# =========================================================
# chatbot.py already contains /api

app.include_router(chatbot_router)

print("✅ AI Chatbot Router Loaded")


# =========================================================
# SOIL ANALYSIS ROUTER
# =========================================================
# soil.py already contains prefix="/api"
# Final endpoint: /api/soil

app.include_router(soil_router)

print("✅ Soil Analysis Router Loaded")


# =========================================================
# USER PROFILE ROUTER
# =========================================================
# user_profile.py contains /profile/{email}
# Final endpoint: /api/profile/{email}

app.include_router(
    profile_router,
    prefix="/api"
)

print("✅ User Profile Router Loaded")


# =========================================================
# PEST DETECTION ROUTER
# =========================================================
# pest.py already contains prefix="/api/pest"
# Final endpoint: /api/pest/detect

app.include_router(pest_router)

print("✅ Pest Detection Router Loaded")


# =========================================================
# HOME ROUTE
# =========================================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "AI Smart Agriculture Platform Backend is Running",
        "status": "Online",
        "version": "1.0.0"
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health():

    return {
        "success": True,
        "status": "healthy",
        "message": "Backend is working properly"
    }


# =========================================================
# STARTUP EVENT
# =========================================================

@app.on_event("startup")
async def startup_event():

    print()
    print("================================================")
    print("       AI SMART AGRICULTURE PLATFORM")
    print("================================================")
    print("✅ FastAPI Backend Started")
    print("📡 Server: http://127.0.0.1:8000")
    print("📖 Swagger: http://127.0.0.1:8000/docs")
    print("================================================")
    print()


# =========================================================
# END
# =========================================================
