# SignBridge AI Model

Training pipeline for the CNN-LSTM gesture recognition model.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Training Pipeline

1. **Data Preprocessing**:
```bash
python data_preprocessing.py --input ../datasets/ISL_images --output ../datasets/landmark_data
```

2. **Model Training**:
```bash
python train.py --data ../datasets/landmark_data --output models/gesture_model.h5
```

3. **Model Evaluation**:
```bash
python evaluate.py --model models/gesture_model.h5 --test-data ../datasets/landmark_data/test
```

4. **Convert to TFLite**:
```bash
python convert_to_tflite.py --model models/gesture_model.h5 --output models/gesture_model.tflite
```

## Model Architecture

- **Input**: 21-point hand landmarks (63 features: 21 × 3 dimensions)
- **CNN Layers**: Spatial feature extraction
- **LSTM Layers**: Temporal sequence modeling
- **Output**: Softmax probabilities over 50+ ISL gesture classes

## Notebooks

Explore the `notebooks/` directory for experimentation and analysis:
- `exploration.ipynb` - Data exploration and visualization
- `model_experiments.ipynb` - Model architecture experiments
