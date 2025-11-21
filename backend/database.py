# database.py
import motor.motor_asyncio
from bson.objectid import ObjectId

# Connection String (Use your local MongoDB or MongoDB Atlas URL)
MONGO_DETAILS = "mongodb://localhost:27017"

client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_DETAILS)
database = client.pneumonia_db
user_collection = database.get_collection("patients")

# Helper to convert Mongo ID to string
def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "fullname": user["fullname"],
        "email": user["email"],
        "phone": user.get("phone"),
        "sex": user.get("sex"),
        "address": user.get("address"),
        "medications": user.get("medications", []),
        "history": user.get("history", [])
    }