from pydantic import BaseModel, EmailStr
from typing import List, Optional


# =========================================================
# USER MODELS
# =========================================================

class UserRegister(BaseModel):

    name: str

    email: EmailStr

    phone: str

    password: str


class UserLogin(BaseModel):

    email: EmailStr

    password: str


# =========================================================
# CROP RECOMMENDATION
# =========================================================

class CropInput(BaseModel):

    N: float

    P: float

    K: float

    temperature: float

    humidity: float

    ph: float

    rainfall: float


class CropResponse(BaseModel):

    success: bool

    recommended_crop: str


# =========================================================
# FERTILIZER RECOMMENDATION
# =========================================================

class FertilizerInput(BaseModel):

    crop: str

    nitrogen: float

    phosphorus: float

    potassium: float

    soil_type: str


class FertilizerResult(BaseModel):

    fertilizer: str

    quantity: str

    organic_option: str

    application_method: str

    best_time: str

    benefits: str

    farmer_advice: str


class FertilizerResponse(BaseModel):

    success: bool

    result: Optional[FertilizerResult] = None

    message: Optional[str] = None


# =========================================================
# WEATHER
# =========================================================

class WeatherInput(BaseModel):

    city: str


class WeatherResponse(BaseModel):

    success: bool

    city: str

    country: Optional[str] = None

    temperature: float

    feels_like: Optional[float] = None

    humidity: int

    pressure: Optional[int] = None

    wind_speed: float

    weather: str

    description: Optional[str] = None

    icon: Optional[str] = None


# =========================================================
# MARKET PRICE
# =========================================================

class MarketInput(BaseModel):

    state: str

    commodity: str


class MarketResponse(BaseModel):

    success: bool

    state: Optional[str] = None

    commodity: Optional[str] = None

    total_records: Optional[int] = None

    records: List[dict] = []

    message: Optional[str] = None


# =========================================================
# DISEASE DETECTION
# =========================================================

class DiseaseResponse(BaseModel):

    success: bool

    unknown: bool

    plant: str

    disease: str

    status: str

    confidence: float

    ai_result: dict


# =========================================================
# PEST DETECTION
# =========================================================

class PestDetection(BaseModel):

    pest: str

    confidence: float

    box: dict


class PestResponse(BaseModel):

    detected: bool

    pest: Optional[str] = None

    confidence: float

    detections: List[PestDetection] = []

    total_detections: int

    image: str