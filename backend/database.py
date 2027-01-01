from pymongo import MongoClient

client = MongoClient(
    "mongodb://localhost:27017/",
    serverSelectionTimeoutMS=5000
)

try:
    client.server_info()
    print("✅ MongoDB Connected Successfully")
except Exception as e:
    print("❌ MongoDB Connection Failed")
    print(e)

db = client["ASAP"]

users_collection = db["users"]
crop_collection = db["crop_recommendation"]
disease_collection = db["disease_detection"]
weather_collection = db["weather"]
market_collection = db["market"]