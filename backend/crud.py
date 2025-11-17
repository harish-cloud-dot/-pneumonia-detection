from pydantic import BaseModel
from typing import List

# In-memory fake DB (you can replace with SQLite later)
db = []

class PredictionRecord(BaseModel):
    id: int
    result: str
    confidence: float
    note: str = ""
