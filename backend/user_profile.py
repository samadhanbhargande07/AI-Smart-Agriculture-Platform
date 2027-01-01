from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from database import users_collection


# =========================================================
# ROUTER
# =========================================================

router = APIRouter()


# =========================================================
# PROFILE MODEL
# =========================================================

class ProfileUpdate(BaseModel):

    name: str
    email: EmailStr
    phone: str
    address: str = ""


# =========================================================
# GET PROFILE
# =========================================================

@router.get("/profile/{email}")
async def get_profile(email: str):

    try:

        email = email.lower().strip()

        user = users_collection.find_one({
            "email": email
        })

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User Not Found"
            )

        return {

            "success": True,

            "name": user.get("name", ""),

            "email": user.get("email", ""),

            "phone": user.get("phone", ""),

            "address": user.get("address", "")

        }

    except HTTPException:
        raise

    except Exception as e:

        print("❌ GET PROFILE ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Failed to load profile"
        )


# =========================================================
# UPDATE PROFILE
# =========================================================

@router.put("/profile/{email}")
async def update_profile(
    email: str,
    data: ProfileUpdate
):

    try:

        # -------------------------------------------------
        # OLD EMAIL
        # -------------------------------------------------

        old_email = email.lower().strip()

        # -------------------------------------------------
        # FIND CURRENT USER
        # -------------------------------------------------

        user = users_collection.find_one({
            "email": old_email
        })

        if not user:

            raise HTTPException(
                status_code=404,
                detail="User Not Found"
            )

        # -------------------------------------------------
        # CLEAN DATA
        # -------------------------------------------------

        new_name = data.name.strip()

        new_email = str(data.email).lower().strip()

        new_phone = data.phone.strip()

        new_address = data.address.strip()

        # -------------------------------------------------
        # NAME VALIDATION
        # -------------------------------------------------

        if not new_name:

            raise HTTPException(
                status_code=400,
                detail="Name cannot be empty"
            )

        # -------------------------------------------------
        # PHONE VALIDATION
        # -------------------------------------------------

        if not new_phone.isdigit():

            raise HTTPException(
                status_code=400,
                detail="Mobile number must contain only digits"
            )

        if len(new_phone) != 10:

            raise HTTPException(
                status_code=400,
                detail="Enter valid 10 digit mobile number"
            )

        # -------------------------------------------------
        # EMAIL CHECK
        # -------------------------------------------------

        if new_email != old_email:

            existing_email = users_collection.find_one({
                "email": new_email
            })

            if existing_email:

                raise HTTPException(
                    status_code=400,
                    detail="Email already registered"
                )

        # -------------------------------------------------
        # PHONE CHECK
        # -------------------------------------------------

        existing_phone = users_collection.find_one({
            "phone": new_phone
        })

        if existing_phone:

            if str(existing_phone["_id"]) != str(user["_id"]):

                raise HTTPException(
                    status_code=400,
                    detail="Mobile number already registered"
                )

        # -------------------------------------------------
        # UPDATE MONGODB
        # -------------------------------------------------

        update_result = users_collection.update_one(

            {
                "_id": user["_id"]
            },

            {
                "$set": {

                    "name": new_name,

                    "email": new_email,

                    "phone": new_phone,

                    "address": new_address

                }
            }

        )

        # -------------------------------------------------
        # CHECK UPDATE
        # -------------------------------------------------

        if update_result.matched_count == 0:

            raise HTTPException(
                status_code=404,
                detail="User not found during update"
            )

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return {

            "success": True,

            "message": "Profile Updated Successfully",

            "name": new_name,

            "email": new_email,

            "phone": new_phone,

            "address": new_address

        }

    except HTTPException:
        raise

    except Exception as e:

        print("================================")
        print("❌ PROFILE UPDATE ERROR")
        print(type(e).__name__)
        print(str(e))
        print("================================")

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )