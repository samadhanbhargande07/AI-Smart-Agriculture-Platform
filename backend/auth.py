
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from database import users_collection

import os
import base64
import requests

from dotenv import load_dotenv
from urllib.parse import urlencode


# =========================================================
# ENVIRONMENT
# =========================================================

load_dotenv()

MC_CUSTOMER_ID = os.getenv("MESSAGECENTRAL_CUSTOMER_ID")
MC_PASSWORD = os.getenv("MESSAGECENTRAL_PASSWORD")
MC_EMAIL = os.getenv("MESSAGECENTRAL_EMAIL", "")

MC_BASE_URL = "https://cpaas.messagecentral.com"

MC_AUTH_TOKEN = None


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# =========================================================
# PASSWORD HASHING
# =========================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# =========================================================
# OTP STORAGE
# =========================================================

otp_storage = {}


# =========================================================
# MODELS
# =========================================================

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str


class ResetPasswordRequest(BaseModel):
    phone: str
    password: str


# =========================================================
# PHONE VALIDATION
# =========================================================

def validate_phone(phone: str):

    phone = phone.strip()

    if not phone.isdigit() or len(phone) != 10:
        raise HTTPException(
            status_code=400,
            detail="Enter valid 10 digit mobile number"
        )

    return phone


# =========================================================
# MESSAGECENTRAL TOKEN GENERATION
# =========================================================

def generate_messagecentral_token():

    global MC_AUTH_TOKEN

    if not MC_CUSTOMER_ID or not MC_PASSWORD:
        raise HTTPException(
            status_code=500,
            detail="MessageCentral Customer ID or Password missing in .env"
        )

    encoded_password = base64.b64encode(
        MC_PASSWORD.encode("utf-8")
    ).decode("utf-8")

    params = {
        "customerId": MC_CUSTOMER_ID,
        "key": encoded_password,
        "scope": "NEW",
        "country": "91"
    }

    if MC_EMAIL:
        params["email"] = MC_EMAIL

    try:

        response = requests.get(
            f"{MC_BASE_URL}/auth/v1/authentication/token",
            params=params,
            timeout=20
        )

        print("MESSAGECENTRAL TOKEN STATUS:", response.status_code)

        result = response.json()

        if response.status_code != 200:

            print("MESSAGECENTRAL TOKEN ERROR:", result)

            raise HTTPException(
                status_code=502,
                detail="MessageCentral token generation failed"
            )

        token = result.get("token")

        if not token and isinstance(result.get("data"), dict):
            token = result["data"].get("authToken")

        if not token:

            raise HTTPException(
                status_code=502,
                detail="Authentication token not received"
            )

        MC_AUTH_TOKEN = token

        print("MESSAGECENTRAL TOKEN GENERATED SUCCESSFULLY")

        return MC_AUTH_TOKEN

    except requests.exceptions.RequestException as e:

        print("MESSAGECENTRAL CONNECTION ERROR:", str(e))

        raise HTTPException(
            status_code=502,
            detail="Unable to connect to MessageCentral"
        )


# =========================================================
# MESSAGECENTRAL REQUEST HELPER
# =========================================================

def mc_request(method, endpoint, params=None):

    global MC_AUTH_TOKEN

    for attempt in range(2):

        if not MC_AUTH_TOKEN:
            generate_messagecentral_token()

        headers = {
            "authToken": MC_AUTH_TOKEN
        }

        try:

            response = requests.request(
                method,
                f"{MC_BASE_URL}{endpoint}",
                headers=headers,
                params=params,
                timeout=20
            )

            print("MESSAGECENTRAL STATUS:", response.status_code)

            if response.status_code == 401 and attempt == 0:

                print("TOKEN INVALID - GENERATING NEW TOKEN")

                MC_AUTH_TOKEN = None
                continue

            return response

        except requests.exceptions.Timeout:

            raise HTTPException(
                status_code=504,
                detail="MessageCentral request timeout"
            )

        except requests.exceptions.RequestException as e:

            print("MESSAGECENTRAL REQUEST ERROR:", str(e))

            raise HTTPException(
                status_code=502,
                detail="MessageCentral connection failed"
            )

    raise HTTPException(
        status_code=502,
        detail="MessageCentral authentication failed"
    )


# =========================================================
# REGISTER
# =========================================================

@router.post("/register")
async def register(user: RegisterRequest):

    try:

        name = user.name.strip()
        email = str(user.email).lower().strip()
        phone = validate_phone(user.phone)
        password = user.password

        if not name:
            raise HTTPException(
                status_code=400,
                detail="Name cannot be empty"
            )

        if len(password) < 6:
            raise HTTPException(
                status_code=400,
                detail="Password must contain at least 6 characters"
            )

        if users_collection.find_one({"email": email}):
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        if users_collection.find_one({"phone": phone}):
            raise HTTPException(
                status_code=400,
                detail="Mobile number already registered"
            )

        hashed_password = pwd_context.hash(password)

        users_collection.insert_one({
            "name": name,
            "email": email,
            "phone": phone,
            "password": hashed_password,
            "address": "",
            "profilePhoto": ""
        })

        return {
            "success": True,
            "message": "Registration Successful"
        }

    except HTTPException:
        raise

    except Exception as e:

        print("REGISTER ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Registration failed"
        )


# =========================================================
# LOGIN
# =========================================================

@router.post("/login")
async def login(user: LoginRequest):

    try:

        email = str(user.email).lower().strip()

        db_user = users_collection.find_one({
            "email": email
        })

        if not db_user:

            raise HTTPException(
                status_code=401,
                detail="Invalid Email or Password"
            )

        stored_password = db_user.get("password", "")

        if not pwd_context.verify(
            user.password,
            stored_password
        ):

            raise HTTPException(
                status_code=401,
                detail="Invalid Email or Password"
            )

        return {
            "success": True,
            "message": "Login Successful",
            "name": db_user.get("name", ""),
            "email": db_user.get("email", ""),
            "phone": db_user.get("phone", "")
        }

    except HTTPException:
        raise

    except Exception as e:

        print("LOGIN ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Login failed"
        )


# =========================================================
# FORGOT PASSWORD - SEND OTP
# =========================================================

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):

    phone = validate_phone(data.phone)

    user = users_collection.find_one({
        "phone": phone
    })

    if not user:

        raise HTTPException(
            status_code=404,
            detail="Mobile number is not registered"
        )

    params = {
        "countryCode": "91",
        "flowType": "SMS",
        "mobileNumber": phone,
        "otpLength": "6"
    }

    response = mc_request(
        "POST",
        "/verification/v3/send",
        params=params
    )

    try:
        result = response.json()
    except ValueError:
        result = {}

    print("MESSAGECENTRAL OTP RESPONSE:", result)

    if response.status_code not in [200, 201]:

        raise HTTPException(
            status_code=502,
            detail=result.get(
                "message",
                "OTP sending failed"
            )
        )

    response_data = result.get("data", {})

    verification_id = response_data.get("verificationId")

    if not verification_id:

        raise HTTPException(
            status_code=502,
            detail="Verification ID not received"
        )

    otp_storage[phone] = {
        "verificationId": str(verification_id),
        "verified": False
    }

    return {
        "success": True,
        "message": "OTP sent successfully"
    }


# =========================================================
# VERIFY OTP
# =========================================================

@router.post("/verify-otp")
async def verify_otp(data: VerifyOTPRequest):

    phone = validate_phone(data.phone)
    otp = data.otp.strip()

    if not otp.isdigit() or len(otp) != 6:

        raise HTTPException(
            status_code=400,
            detail="Enter valid 6 digit OTP"
        )

    saved_data = otp_storage.get(phone)

    if not saved_data:

        raise HTTPException(
            status_code=400,
            detail="OTP not found. Request a new OTP"
        )

    verification_id = saved_data.get("verificationId")

    if not verification_id:

        raise HTTPException(
            status_code=400,
            detail="Verification ID not found"
        )

    params = {
        "verificationId": verification_id,
        "code": otp
    }

    response = mc_request(
        "GET",
        "/verification/v3/validateOtp",
        params=params
    )

    try:
        result = response.json()
    except ValueError:
        result = {}

    print("MESSAGECENTRAL VERIFY RESPONSE:", result)

    if response.status_code not in [200, 201]:

        raise HTTPException(
            status_code=400,
            detail=result.get(
                "message",
                "OTP verification failed"
            )
        )

    response_data = result.get("data", {})

    verification_status = response_data.get(
        "verificationStatus",
        ""
    )

    if verification_status != "VERIFICATION_COMPLETED":

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    otp_storage[phone]["verified"] = True

    return {
        "success": True,
        "message": "OTP verified successfully"
    }


# =========================================================
# RESET PASSWORD
# =========================================================

@router.put("/reset-password")
async def reset_password(data: ResetPasswordRequest):

    phone = validate_phone(data.phone)
    password = data.password

    if len(password) < 6:

        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 6 characters"
        )

    user = users_collection.find_one({
        "phone": phone
    })

    if not user:

        raise HTTPException(
            status_code=404,
            detail="Mobile number is not registered"
        )

    saved_data = otp_storage.get(phone)

    if not saved_data or not saved_data.get("verified"):

        raise HTTPException(
            status_code=400,
            detail="OTP verification required"
        )

    try:

        hashed_password = pwd_context.hash(password)

        result = users_collection.update_one(
            {"phone": phone},
            {
                "$set": {
                    "password": hashed_password
                }
            }
        )

        if result.matched_count == 0:

            raise HTTPException(
                status_code=400,
                detail="Password was not changed"
            )

        otp_storage.pop(phone, None)

        return {
            "success": True,
            "message": "Password Reset Successfully"
        }

    except HTTPException:
        raise

    except Exception as e:

        print("RESET PASSWORD ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Password reset failed"
        )
