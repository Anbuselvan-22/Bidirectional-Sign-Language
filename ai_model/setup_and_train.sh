#!/bin/bash

# SignBridge AI Model Setup and Training Script
# For macOS

set -e  # Exit on error

echo "=================================="
echo "SignBridge AI Model Setup"
echo "=================================="

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo "Upgrading pip..."
pip install --upgrade pip

# Install requirements
echo "Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "✅ Setup complete!"
echo ""
echo "=================================="
echo "Starting Data Preprocessing"
echo "=================================="

# Preprocess alphabets dataset
echo "Processing ISL Alphabets dataset..."
python data_preprocessing.py \
    --input ../datasets/ISL_Alphabets \
    --output ../datasets/landmark_data/alphabets \
    --test-size 0.2 \
    --val-size 0.1

echo ""
echo "=================================="
echo "Starting Model Training"
echo "=================================="

# Create models directory
mkdir -p models

# Train model
echo "Training gesture recognition model..."
python train.py \
    --data ../datasets/landmark_data/alphabets \
    --output models/alphabet_model.h5 \
    --epochs 50 \
    --batch-size 32

echo ""
echo "=================================="
echo "Evaluating Model"
echo "=================================="

# Evaluate model
python evaluate.py \
    --model models/alphabet_model.h5 \
    --test-data ../datasets/landmark_data/alphabets

echo ""
echo "=================================="
echo "Converting to TensorFlow Lite"
echo "=================================="

# Convert to TFLite
python convert_to_tflite.py \
    --model models/alphabet_model.h5 \
    --output models/alphabet_model.tflite

echo ""
echo "=================================="
echo "✅ All Done!"
echo "=================================="
echo ""
echo "Model files created:"
echo "  - models/alphabet_model.h5 (Keras model)"
echo "  - models/alphabet_model.tflite (Mobile model)"
echo ""
echo "To train phrases model, run:"
echo "  python data_preprocessing.py --input ../datasets/ISL_Phrases --output ../datasets/landmark_data/phrases"
echo "  python train.py --data ../datasets/landmark_data/phrases --output models/phrase_model.h5"
echo ""
