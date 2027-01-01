from fastapi import APIRouter
from dotenv import load_dotenv

import requests
import os

from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry


# =========================================================
# LOAD ENVIRONMENT
# =========================================================

load_dotenv()


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    tags=["Market"]
)


# =========================================================
# API KEY
# =========================================================

API_KEY = os.getenv("DATA_GOV_API_KEY")


# =========================================================
# STATE NAME MAP
# =========================================================

STATE_MAP = {
    "Kerala": "Keralam"
}


# =========================================================
# DATA.GOV.IN URL
# =========================================================

MARKET_API_URL = (
    "https://api.data.gov.in/resource/"
    "9ef84268-d588-465a-a308-a864a43d0070"
)


# =========================================================
# REQUEST SESSION
# =========================================================

session = requests.Session()

retry = Retry(
    total=3,
    backoff_factor=1,
    status_forcelist=[
        500,
        502,
        503,
        504
    ],
    allowed_methods=["GET"]
)

adapter = HTTPAdapter(
    max_retries=retry
)

session.mount(
    "https://",
    adapter
)


# =========================================================
# HEADERS
# =========================================================

HEADERS = {
    "User-Agent": "Mozilla/5.0"
}


# =========================================================
# MARKET DATA
# =========================================================

@router.get("/market")
def get_market(
    state: str,
    commodity: str
):

    # =====================================================
    # API KEY CHECK
    # =====================================================

    if not API_KEY:
        return {
            "success": False,
            "message": "DATA_GOV_API_KEY Not Found"
        }


    # =====================================================
    # CLEAN INPUT
    # =====================================================

    state = state.strip()
    commodity = commodity.strip()


    # =====================================================
    # EMPTY INPUT CHECK
    # =====================================================

    if not state:
        return {
            "success": False,
            "message": "State is required"
        }


    if not commodity:
        return {
            "success": False,
            "message": "Commodity is required"
        }


    # =====================================================
    # STATE CONVERSION
    # =====================================================

    state = STATE_MAP.get(
        state,
        state
    )


    # =====================================================
    # API PARAMETERS
    # =====================================================

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 20,
        "filters[state]": state,
        "filters[commodity]": commodity
    }


    # =====================================================
    # REQUEST
    # =====================================================

    try:

        response = session.get(
            MARKET_API_URL,
            params=params,
            headers=HEADERS,
            timeout=(10, 60)
        )


        # =================================================
        # DEBUG
        # =================================================

        print("======================================")
        print("🌾 MARKET API REQUEST")
        print("State:", state)
        print("Commodity:", commodity)
        print("Status:", response.status_code)
        print("URL:", response.url)
        print("======================================")


        # =================================================
        # HTTP ERROR
        # =================================================

        response.raise_for_status()


        # =================================================
        # JSON RESPONSE
        # =================================================

        data = response.json()


        # =================================================
        # CHECK RECORDS
        # =================================================

        if "records" not in data:

            return {
                "success": False,
                "message": "Government API Error",
                "response": data
            }


        records = data.get(
            "records",
            []
        )


        # =================================================
        # NO DATA
        # =================================================

        if len(records) == 0:

            return {
                "success": False,
                "message": "No Market Data Found",
                "state": state,
                "commodity": commodity,
                "records": []
            }


        # =================================================
        # SUCCESS
        # =================================================

        return {
            "success": True,
            "state": state,
            "commodity": commodity,
            "total_records": len(records),
            "records": records
        }


    # =====================================================
    # TIMEOUT
    # =====================================================

    except requests.exceptions.Timeout:

        print(
            "❌ Government Server Timeout"
        )

        return {
            "success": False,
            "message":
                "Government Server Timeout. Please try again."
        }


    # =====================================================
    # CONNECTION ERROR
    # =====================================================

    except requests.exceptions.ConnectionError as e:

        print(
            "❌ Connection Error:",
            str(e)
        )

        return {
            "success": False,
            "message":
                "Unable to connect to Government Market API."
        }


    # =====================================================
    # REQUEST ERROR
    # =====================================================

    except requests.exceptions.RequestException as e:

        print(
            "❌ Market API Error:",
            str(e)
        )

        return {
            "success": False,
            "message": str(e)
        }


    # =====================================================
    # JSON ERROR
    # =====================================================

    except ValueError as e:

        print(
            "❌ Invalid JSON Response:",
            str(e)
        )

        return {
            "success": False,
            "message":
                "Government API returned invalid data."
        }


    # =====================================================
    # GENERAL ERROR
    # =====================================================

    except Exception as e:

        print(
            "❌ Unexpected Market Error:",
            str(e)
        )

        return {
            "success": False,
            "message": str(e)
        }