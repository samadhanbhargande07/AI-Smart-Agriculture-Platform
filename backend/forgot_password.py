from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from passlib.context import CryptContext

from database import users_collection

from dotenv import load_dotenv
from twilio.rest import Client

import os


# =========================================================
# LOAD ENVIRONMENT VARIABLES
# =========================================================

load_dotenv()


TWILIO_ACCOUNT_SID = os.getenv(
    "TWILIO_ACCOUNT_SID"
)

TWILIO_AUTH_TOKEN = os.getenv(
    "TWILIO_AUTH_TOKEN"
)

TWILIO_VERIFY_SERVICE_SID = os.getenv(
    "TWILIO_VERIFY_SERVICE_SID"
)


# =========================================================
# TWILIO CLIENT
# =========================================================

twilio_client = Client(
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/auth",
    tags=["Forgot Password"]
)


# =========================================================
# PASSWORD HASHING
# =========================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# =========================================================
# MODELS
# =========================================================

class ForgotPassword(BaseModel):
    mobile: str


class VerifyOTP(BaseModel):
    mobile: str
    otp: str


class ResetPassword(BaseModel):
    mobile: str
    new_password: str


# =========================================================
# PHONE VALIDATION
# =========================================================

def validate_mobile(mobile: str):

    mobile = mobile.strip()

    if not mobile.isdigit() or len(mobile) != 10:

        raise HTTPException(
            status_code=400,
            detail="Enter valid 10 digit mobile number"
        )

    return mobile


# =========================================================
# FORGOT PASSWORD - SEND OTP
# =========================================================

@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPassword
):

    mobile = validate_mobile(
        data.mobile
    )


    # -----------------------------------------------------
    # CHECK USER IN DATABASE
    # -----------------------------------------------------

    user = users_collection.find_one({
        "phone": mobile
    })


    if not user:

        raise HTTPException(
            status_code=404,
            detail="Mobile number is not registered"
        )


    # -----------------------------------------------------
    # CHECK TWILIO CONFIGURATION
    # -----------------------------------------------------

    if not TWILIO_ACCOUNT_SID:

        raise HTTPException(
            status_code=500,
            detail="Twilio Account SID is not configured"
        )


    if not TWILIO_AUTH_TOKEN:

        raise HTTPException(
            status_code=500,
            detail="Twilio Auth Token is not configured"
        )


    if not TWILIO_VERIFY_SERVICE_SID:

        raise HTTPException(
            status_code=500,
            detail="Twilio Verify Service SID is not configured"
        )


    # -----------------------------------------------------
    # SEND OTP USING TWILIO
    # -----------------------------------------------------

    try:

        verification = (
            twilio_client
            .verify
            .v2
            .services(
                TWILIO_VERIFY_SERVICE_SID
            )
            .verifications
            .create(
                to=f"+91{mobile}",
                channel="sms"
            )
        )


        print(
            f"OTP SMS sent to +91{mobile}"
        )

        print(
            "Twilio Status:",
            verification.status
        )


        return {

            "success": True,

            "message":
                "OTP sent successfully to your mobile number."

        }


    except Exception as e:

        print(
            "TWILIO SEND OTP ERROR:",
            str(e)
        )


        raise HTTPException(

            status_code=500,

            detail=
                "Unable to send OTP. Please try again."

        )


# =========================================================
# VERIFY OTP
# =========================================================

@router.post("/verify-otp")
async def verify_otp(
    data: VerifyOTP
):

    mobile = validate_mobile(
        data.mobile
    )

    otp = data.otp.strip()


    # -----------------------------------------------------
    # VALIDATE OTP
    # -----------------------------------------------------

    if not otp.isdigit() or len(otp) != 6:

        raise HTTPException(
            status_code=400,
            detail="OTP must contain 6 digits"
        )


    # -----------------------------------------------------
    # CHECK USER
    # -----------------------------------------------------

    user = users_collection.find_one({
        "phone": mobile
    })


    if not user:

        raise HTTPException(
            status_code=404,
            detail="Mobile number is not registered"
        )


    # -----------------------------------------------------
    # CHECK TWILIO
    # -----------------------------------------------------

    if not TWILIO_VERIFY_SERVICE_SID:

        raise HTTPException(
            status_code=500,
            detail=
                "Twilio Verify Service SID is not configured"
        )


    # -----------------------------------------------------
    # VERIFY OTP
    # -----------------------------------------------------

    try:

        verification_check = (
            twilio_client
            .verify
            .v2
            .services(
                TWILIO_VERIFY_SERVICE_SID
            )
            .verification_checks
            .create(
                to=f"+91{mobile}",
                code=otp
            )
        )


        print(
            "OTP Verification Status:",
            verification_check.status
        )


        if verification_check.status != "approved":

            raise HTTPException(

                status_code=400,

                detail=
                    "Invalid or expired OTP"

            )


        return {

            "success": True,

            "message":
                "OTP verified successfully"

        }


    except HTTPException:

        raise


    except Exception as e:

        print(
            "TWILIO VERIFY ERROR:",
            str(e)
        )


        raise HTTPException(

            status_code=500,

            detail=
                "OTP verification failed"

        )


# =========================================================
# RESET PASSWORD
# =========================================================

@router.put("/reset-password")
async def reset_password(
    data: ResetPassword
):

    mobile = validate_mobile(
        data.mobile
    )


    # -----------------------------------------------------
    # PASSWORD VALIDATION
    # -----------------------------------------------------

    if len(data.new_password) < 6:

        raise HTTPException(

            status_code=400,

            detail=
                "Password must contain at least 6 characters"

        )


    # -----------------------------------------------------
    # CHECK USER
    # -----------------------------------------------------

    user = users_collection.find_one({

        "phone": mobile

    })


    if not user:

        raise HTTPException(

            status_code=404,

            detail=
                "Mobile number is not registered"

        )


    # -----------------------------------------------------
    # HASH PASSWORD
    # -----------------------------------------------------

    try:

        hashed_password = pwd_context.hash(
            data.new_password
        )

    except Exception as e:

        print(
            "PASSWORD HASH ERROR:",
            str(e)
        )

        raise HTTPException(

            status_code=500,

            detail=
                "Unable to hash password"

        )


    # -----------------------------------------------------
    # UPDATE PASSWORD
    # -----------------------------------------------------

    result = users_collection.update_one(

        {
            "phone": mobile
        },

        {
            "$set": {

                "password":
                    hashed_password

            }

        }

    )


    # -----------------------------------------------------
    # CHECK UPDATE
    # -----------------------------------------------------

    if result.modified_count == 0:

        raise HTTPException(

            status_code=400,

            detail=
                "Password was not changed"

        )


    return {

        "success": True,

        "message":
            "Password reset successfully"

    }