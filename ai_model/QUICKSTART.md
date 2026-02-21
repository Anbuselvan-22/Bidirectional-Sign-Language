# AI Model Quick Start Guide

## Option 1: Automated Setup and Training (Recommended)

Run the automated script that does everything:

```bash
cd ai_model
./setup_and_train.sh
```

This will:
1. Create virtual environment
2. Install all dependencies
3. Preprocess the ISL Alphabets dataset
4. Train the model (50 epochs)
5. Evaluate the model
6. Convert to TensorFlow Lite

**Time:** ~30-60 minutes depending on your machine

---

## Option 2: Manual Step-by-Step

### Step 1: Setup Environment

```bash
cd ai_model

# Create virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### Step 2: Preprocess Data

```bash
# Process alphabets (26 classes, ~12,000 images)
python3 data_preprocessing.py \
    --input ../datasets/ISL_Alphabets \
    --output ../datasets/landmark_data/alphabets

# Process phrases (44 classes, ~1,700 images)
python3 data_preprocessing.py \
    --input ../datasets/ISL_Phrases \
    --output ../datasets/landmark_data/phrases
```

### Step 3: Train Model

```bash
# Create models directory
mkdir -p models

# Train on alphabets
python3 train.py \
    --data ../datasets/landmark_data/alphabets \
    --output models/alphabet_model.h5 \
    --epochs 50 \
    --batch-size 32

# Train on phrases
python3 train.py \
    --data ../datasets/landmark_data/phrases \
    --output models/phrase_model.h5 \
    --epochs 50 \
    --batch-size 32
```

### Step 4: Evaluate Model

```bash
# Evaluate alphabets model
python3 evaluate.py \
    --model models/alphabet_model.h5 \
    --test-data ../datasets/landmark_data/alphabets

# Evaluate phrases model
python3 evaluate.py \
    --model models/phrase_model.h5 \
    --test-data ../datasets/landmark_data/phrases
```

### Step 5: Convert to TensorFlow Lite

```bash
# Convert alphabets model
python3 convert_to_tflite.py \
    --model models/alphabet_model.h5 \
    --output models/alphabet_model.tflite

# Convert phrases model
python3 convert_to_tflite.py \
    --model models/phrase_model.h5 \
    --output models/phrase_model.tflite
```

---

## Troubleshooting

### "command not found: python"
Use `python3` instead of `python` on macOS.

### "No module named 'tensorflow'"
Make sure you activated the virtual environment:
```bash
source venv/bin/activate
```

### "Out of memory" during training
Reduce batch size:
```bash
python3 train.py --data ... --output ... --batch-size 16
```

### Virtual environment activation not working
Make sure you're in the `ai_model` directory:
```bash
cd ai_model
source venv/bin/activate
```

---

## Quick Commands Reference

```bash
# Activate environment
source venv/bin/activate

# Deactivate environment
deactivate

# Check Python version
python3 --version

# List installed packages
pip list

# Analyze dataset
python3 analyze_dataset.py ../datasets
```

---

## Expected Output

After successful training, you should have:

```
ai_model/
├── models/
│   ├── alphabet_model.h5          # Keras model (~20MB)
│   ├── alphabet_model.tflite      # Mobile model (~10MB)
│   ├── model_config.json          # Model configuration
│   ├── training_history.png       # Training plots
│   ├── confusion_matrix.png       # Confusion matrix
│   └── per_class_accuracy.png     # Per-class accuracy
└── venv/                          # Virtual environment
```

---

## Next Steps

1. Copy the `.tflite` model to mobile app:
   ```bash
   cp models/alphabet_model.tflite ../mobile_app/src/assets/
   ```

2. Or use the backend API:
   ```bash
   cp models/alphabet_model.h5 ../backend/models/
   ```

3. Start the backend server:
   ```bash
   cd ../backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python3 app.py
   ```
