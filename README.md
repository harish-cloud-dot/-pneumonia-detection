# Pneumonia Detection - FastAPI + React

## Overview
This project provides a FastAPI backend that loads a Keras model (`pneumonia.h5`) and a React frontend to upload chest X-ray images and get a prediction (Pneumonia / Normal).

## How to run

### Backend
1. Open terminal and go to backend:
   ```
   cd pneumonia_fastapi_react/backend
   ```
2. (Optional) create virtualenv and activate it:
   ```
   python -m venv venv
   source venv/bin/activate   # on Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
4. Run server:
   ```
   uvicorn main:app --reload
   ```

API endpoint: `POST http://localhost:8000/predict` (multipart form, field name: file)

### Frontend
1. Open another terminal:
   ```
   cd pneumonia_fastapi_react/frontend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Start dev server:
   ```
   npm start
   ```
Open `http://localhost:3000` to use the UI.

## Notes
- The backend uses the included `pneumonia.h5` model. Preprocessing resizes images to 128x128 grayscale and normalizes to [0,1].
- If your model expects different preprocessing, update `backend/preprocess.py`.
