from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
from jose import jwt, JWTError
import numpy as np

# Import our new modules
from database import user_collection, user_helper
from auth import get_password_hash, verify_password, create_access_token, SECRET_KEY, ALGORITHM
from model_loader import load_model
from preprocess import preprocess_image_bytes

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = load_model()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# ==========================================
# 📝 PYDANTIC MODELS
# ==========================================

class PatientSignup(BaseModel):
    fullname: str
    email: EmailStr
    password: str
    phone: str
    sex: str
    address: str
    medications: Optional[str] = "None"

class PatientLogin(BaseModel):
    email: str
    password: str

# Model for Updating Profile (Everything is optional)
class UserUpdate(BaseModel):
    fullname: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    sex: Optional[str] = None
    medications: Optional[str] = None
    password: Optional[str] = None 

class UserResponse(BaseModel):
    id: str
    fullname: str
    email: str
    phone: str
    sex: str
    address: str
    medications: str
    history: List[dict] = []

# ==========================================
# 🔐 AUTH DEPENDENCY
# ==========================================
async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await user_collection.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user_helper(user)

# ==========================================
# 🚀 ENDPOINTS
# ==========================================

@app.post("/register", status_code=201)
async def register(user: PatientSignup):
    # Check if exists
    existing_user = await user_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = {
        "fullname": user.fullname,
        "email": user.email,
        "password": hashed_password,
        "phone": user.phone,
        "sex": user.sex,
        "address": user.address,
        "medications": user.medications,
        "history": [] # Empty list for X-ray history
    }
    await user_collection.insert_one(new_user)
    return {"message": "User created successfully"}

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    # Note: OAuth2 form sends 'username', we treat it as email
    user = await user_collection.find_one({"email": form_data.username})
    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["email"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user

# --- NEW: Update Profile Endpoint ---
@app.put("/profile")
async def update_profile(payload: UserUpdate, current_user: dict = Depends(get_current_user)):
    # Filter out None values (only update what the user sent)
    update_data = {k: v for k, v in payload.dict().items() if v is not None and v != ""}
    
    # If password is being changed, hash it first
    if "password" in update_data:
        update_data["password"] = get_password_hash(update_data["password"])

    if not update_data:
        raise HTTPException(status_code=400, detail="No data provided")

    # Update in MongoDB
    await user_collection.update_one(
        {"email": current_user["email"]},
        {"$set": update_data}
    )
    
    return {"message": "Profile updated successfully"}

# --- Prediction Endpoint (Protected) ---
@app.post("/predict_and_save")
async def predict_save(
    file: UploadFile = File(...), 
    current_user: dict = Depends(get_current_user)
):
    content = await file.read()
    img = preprocess_image_bytes(content)
    preds = model.predict(img)
    
    # Logic (Binary or Softmax)
    if preds.shape[-1] == 1:
        prob = float(preds[0][0])
        label = "Pneumonia" if prob >= 0.5 else "Normal"
        conf = prob if prob >= 0.5 else (1 - prob)
    else:
        prob = preds[0]
        idx = int(np.argmax(prob))
        conf = float(prob[idx])
        label = "Pneumonia" if idx == 1 else "Normal"

    record = {
        "date": str(datetime.now()),
        "result": label,
        "confidence": round(conf, 4),
        "filename": file.filename
    }

    # Update User in MongoDB
    await user_collection.update_one(
        {"email": current_user["email"]},
        {"$push": {"history": record}}
    )

    return {"prediction": label, "confidence": round(conf, 4)}