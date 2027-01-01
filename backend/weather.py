
from fastapi import APIRouter, HTTPException
from dotenv import load_dotenv

import requests
import os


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
    tags=["Weather"]
)


# =========================================================
# OPENWEATHER CONFIGURATION
# =========================================================

API_KEY = os.getenv("OPENWEATHER_API_KEY")

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

if API_KEY:
    print("✅ WEATHER: OPENWEATHER API KEY LOADED")
else:
    print("❌ WEATHER: OPENWEATHER API KEY NOT FOUND")


# =========================================================
# WEATHER API
# =========================================================

@router.get("/weather/{city}")
def weather(city: str):

    # -----------------------------------------------------
    # CHECK API KEY
    # -----------------------------------------------------

    if not API_KEY:
        raise HTTPException(
            status_code=503,
            detail="OpenWeather API Key not found in .env"
        )

    # -----------------------------------------------------
    # CLEAN CITY NAME
    # -----------------------------------------------------

    city = city.strip()

    if not city:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid city name"
        )

    if len(city) > 100:
        raise HTTPException(
            status_code=400,
            detail="City name is too long"
        )

    # -----------------------------------------------------
    # API PARAMETERS
    # -----------------------------------------------------

    params = {
        "q": city,
        "appid": API_KEY,
        "units": "metric"
    }

    # -----------------------------------------------------
    # API REQUEST
    # -----------------------------------------------------

    try:

        response = requests.get(
            BASE_URL,
            params=params,
            timeout=15
        )

        print("====================================")
        print("🌤️ WEATHER API")
        print("====================================")
        print("City:", city)
        print("Status:", response.status_code)

        # -------------------------------------------------
        # HANDLE API ERRORS
        # -------------------------------------------------

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail=f"Weather information not found for {city}"
            )

        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="Invalid OpenWeather API key"
            )

        if response.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="Weather API request limit reached"
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail="Weather provider returned an error"
            )

        # -------------------------------------------------
        # RESPONSE JSON
        # -------------------------------------------------

        data = response.json()

        # -------------------------------------------------
        # EXTRACT WEATHER INFORMATION
        # -------------------------------------------------

        main_data = data.get("main", {})
        wind_data = data.get("wind", {})
        sys_data = data.get("sys", {})
        weather_list = data.get("weather", [])

        if not main_data or not weather_list:
            raise HTTPException(
                status_code=502,
                detail="Incomplete weather information received"
            )

        current_weather = weather_list[0]

        # -------------------------------------------------
        # WEATHER RESULT
        # -------------------------------------------------

        weather_data = {

            "success": True,

            "city": data.get("name", city),

            "country": sys_data.get("country", ""),

            "temperature": main_data.get("temp"),

            "feels_like": main_data.get("feels_like"),

            "temp_min": main_data.get("temp_min"),

            "temp_max": main_data.get("temp_max"),

            "humidity": main_data.get("humidity"),

            "pressure": main_data.get("pressure"),

            "wind_speed": wind_data.get("speed", 0),

            "wind_direction": wind_data.get("deg"),

            "clouds": data.get("clouds", {}).get("all", 0),

            "visibility": data.get("visibility"),

            "weather": current_weather.get("main", ""),

            "description": current_weather.get(
                "description", ""
            ),

            "icon": current_weather.get("icon", ""),

            "sunrise": sys_data.get("sunrise"),

            "sunset": sys_data.get("sunset"),

            "timezone": data.get("timezone")

        }

        # -------------------------------------------------
        # PRINT RESULT
        # -------------------------------------------------

        print("Temperature:", weather_data["temperature"], "°C")
        print("Humidity:", weather_data["humidity"], "%")
        print("Weather:", weather_data["weather"])
        print("Wind:", weather_data["wind_speed"], "m/s")

        print("✅ Weather data received")
        print("====================================")

        return weather_data

    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except HTTPException:
        raise

    except requests.exceptions.Timeout:

        print("❌ WEATHER REQUEST TIMEOUT")

        raise HTTPException(
            status_code=504,
            detail="Weather server request timed out. Try again."
        )

    except requests.exceptions.ConnectionError:

        print("❌ WEATHER CONNECTION ERROR")

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to weather server"
        )

    except requests.exceptions.RequestException as e:

        print("❌ WEATHER REQUEST ERROR:", str(e))

        raise HTTPException(
            status_code=502,
            detail="Weather service request failed"
        )

    except ValueError:

        raise HTTPException(
            status_code=502,
            detail="Invalid response received from weather server"
        )

    except Exception as e:

        print("❌ WEATHER ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Internal weather server error"
        )


# =========================================================
# TEST ROUTE
# =========================================================

@router.get("/weather")
def weather_home():

    return {
        "success": True,
        "message": "AI Smart Agriculture Weather API is running",
        "endpoint": "/api/weather/{city}",
        "example": "/api/weather/Pune",
        "method": "GET"
    }
