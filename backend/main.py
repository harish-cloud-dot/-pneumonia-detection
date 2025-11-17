from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from model_loader import load_model
from preprocess import preprocess_image_bytes

# ===============================
# FastAPI App Configuration
# ===============================
app = FastAPI(title="Pneumonia Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML Model
model = load_model()

# ============================================================
# 🔥 PREDICT ENDPOINT
# ============================================================
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        img = preprocess_image_bytes(content)
        preds = model.predict(img)

        # binary (sigmoid)
        if preds.shape[-1] == 1:
            prob = float(preds[0][0])
            label = "Pneumonia" if prob >= 0.5 else "Normal"
            confidence = prob if prob >= 0.5 else (1 - prob)

        # softmax (two classes)
        else:
            prob = preds[0]
            idx = int(np.argmax(prob))
            confidence = float(prob[idx])
            label = "Pneumonia" if idx == 1 else "Normal"

        return JSONResponse({
            "prediction": label,
            "confidence": round(confidence, 4)
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {e}")


# ============================================================
# 🔥 FIXED CRUD IMPLEMENTATION
# ============================================================

# In-memory DB
prediction_history = []
auto_id = 1  # auto-incrementing ID


# Only accept fields that frontend sends
class RecordCreate(BaseModel):
    result: str
    confidence: float
    note: Optional[str] = ""


# Full record model (with auto id)
class Record(BaseModel):
    id: int
    result: str
    confidence: float
    note: str = ""


# CREATE
@app.post("/history", response_model=Record)
def create_record(payload: RecordCreate):
    global auto_id
    record = Record(
        id=auto_id,
        result=payload.result,
        confidence=payload.confidence,
        note=payload.note
    )
    prediction_history.append(record)
    auto_id += 1
    return record


# READ ALL
@app.get("/history", response_model=List[Record])
def get_all_records():
    return prediction_history


# READ ONE
@app.get("/history/{record_id}", response_model=Record)
def get_one_record(record_id: int):
    for r in prediction_history:
        if r.id == record_id:
            return r
    raise HTTPException(status_code=404, detail="Record not found")


# UPDATE
@app.put("/history/{record_id}", response_model=Record)
def update_record(record_id: int, payload: RecordCreate):
    for i, r in enumerate(prediction_history):
        if r.id == record_id:
            updated = Record(id=record_id, **payload.dict())
            prediction_history[i] = updated
            return updated
    raise HTTPException(status_code=404, detail="Record not found")


# DELETE
@app.delete("/history/{record_id}")
def delete_record(record_id: int):
    for r in prediction_history:
        if r.id == record_id:
            prediction_history.remove(r)
            return {"message": "Record deleted"}
    raise HTTPException(status_code=404, detail="Record not found")
