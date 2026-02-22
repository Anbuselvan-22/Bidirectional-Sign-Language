from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np

try:
    import tensorflow as tf
    HAS_TENSORFLOW = True
except ImportError:
    HAS_TENSORFLOW = False
import cv2
import json
from pathlib import Path
import io
from PIL import Image

app = FastAPI(title="SignBridge Backend API")

# CORS middleware for mobile app access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model and config at startup
MODEL_PATH = Path("models/alphabet_model.h5")
CONFIG_PATH = Path("models/model_config.json")

model = None
label_map = None
config = None

@app.on_event("startup")
async def load_model():
    """Load the trained model and configuration"""
    global model, label_map, config
    
    if not HAS_TENSORFLOW:
        print("TensorFlow not installed - prediction endpoints disabled")
        return
    
    try:
        if MODEL_PATH.exists():
            print(f"Loading model from {MODEL_PATH}...")
            model = tf.keras.models.load_model(str(MODEL_PATH))
            print("Model loaded successfully!")
            
            if CONFIG_PATH.exists():
                with open(CONFIG_PATH, 'r') as f:
                    config = json.load(f)
                    label_map = config['label_map']
                print(f"Loaded {len(label_map)} gesture classes")
            else:
                print("Warning: model_config.json not found")
        else:
            print(f"Warning: Model file not found at {MODEL_PATH}")
            print("Prediction endpoints will not work until model is available")
    except Exception as e:
        print(f"Error loading model: {e}")

class Point3D(BaseModel):
    x: float
    y: float
    z: float

class HandLandmarks(BaseModel):
    landmarks: List[List[float]]
    handedness: str
    confidence: float

class LandmarkData(BaseModel):
    timestamp: float
    hands: List[HandLandmarks]

class GestureResult(BaseModel):
    label: str
    confidence: float
    alternatives: Optional[List[dict]] = None

@app.get("/")
async def root():
    return {
        "message": "SignBridge Backend API",
        "version": "1.0.0",
        "model_loaded": model is not None,
        "num_classes": len(label_map) if label_map else 0
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_status": "loaded" if model is not None else "not_loaded"
    }

@app.get("/classes")
async def get_classes():
    """Get list of available gesture classes"""
    if label_map is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {"classes": list(label_map.values())}

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess image for model prediction
    
    Args:
        image_bytes: Raw image bytes
    
    Returns:
        Preprocessed image array ready for model
    """
    # Load image
    image = Image.open(io.BytesIO(image_bytes))
    
    # Convert to grayscale
    if image.mode != 'L':
        image = image.convert('L')
    
    # Resize to 64x64
    image = image.resize((64, 64))
    
    # Convert to numpy array and normalize
    img_array = np.array(image).astype(np.float32) / 255.0
    
    # Reshape for model input (batch_size, height, width, channels)
    img_array = img_array.reshape(1, 64, 64, 1)
    
    return img_array

@app.post("/predict-image", response_model=GestureResult)
async def predict_from_image(image: UploadFile = File(...)):
    """
    Predict gesture from uploaded image
    
    Args:
        image: Uploaded image file
    
    Returns:
        Predicted gesture with confidence and alternatives
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Read image bytes
        image_bytes = await image.read()
        
        # Preprocess image
        processed_image = preprocess_image(image_bytes)
        
        # Make prediction
        predictions = model.predict(processed_image, verbose=0)[0]
        
        # Get top prediction
        top_idx = np.argmax(predictions)
        top_confidence = float(predictions[top_idx])
        top_label = label_map[str(top_idx)]
        
        # Get top 3 alternatives
        top_3_indices = np.argsort(predictions)[-3:][::-1]
        alternatives = [
            {
                "label": label_map[str(idx)],
                "confidence": float(predictions[idx])
            }
            for idx in top_3_indices[1:]  # Skip the top prediction
        ]
        
        return GestureResult(
            label=top_label,
            confidence=top_confidence,
            alternatives=alternatives
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict", response_model=GestureResult)
async def predict_gesture(data: LandmarkData):
    """
    Predict gesture from landmark data
    TODO: Implement gesture prediction logic
    """
    return GestureResult(
        label="placeholder",
        confidence=0.0,
        alternatives=[]
    )

@app.post("/speech-to-sign")
async def speech_to_sign(audio: UploadFile = File(...)):
    """
    Convert speech to sign animation sequence
    TODO: Implement speech-to-sign conversion
    """
    return {"message": "Speech-to-sign endpoint", "filename": audio.filename}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
