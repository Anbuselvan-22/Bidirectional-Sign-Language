# Python Version Fix for TensorFlow

## Problem
You have Python 3.14, but TensorFlow only supports Python 3.9-3.11.

## Solution Options

### Option 1: Install Python 3.11 (Recommended)

#### Using Homebrew:
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Python 3.11
brew install python@3.11

# Create virtual environment with Python 3.11
python3.11 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

#### Using pyenv (Alternative):
```bash
# Install pyenv
brew install pyenv

# Install Python 3.11
pyenv install 3.11.7

# Set it as local version for this project
cd /path/to/SignBridge/ai_model
pyenv local 3.11.7

# Create virtual environment
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Option 2: Use Docker (Easiest, No Python Installation Needed)

Create `Dockerfile` in `ai_model/`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --upgrade pip && \
    pip install -r requirements.txt

# Copy code
COPY . .

CMD ["/bin/bash"]
```

Then run:
```bash
cd ai_model

# Build Docker image
docker build -t signbridge-ai .

# Run preprocessing
docker run -v $(pwd)/../datasets:/app/datasets \
           -v $(pwd)/models:/app/models \
           signbridge-ai \
           python data_preprocessing.py --input /app/datasets/ISL_Alphabets --output /app/datasets/landmark_data/alphabets

# Run training
docker run -v $(pwd)/../datasets:/app/datasets \
           -v $(pwd)/models:/app/models \
           signbridge-ai \
           python train.py --data /app/datasets/landmark_data/alphabets --output /app/models/gesture_model.h5
```

### Option 3: Use Google Colab (Free GPU, No Installation)

1. Go to [Google Colab](https://colab.research.google.com/)
2. Create a new notebook
3. Upload your dataset to Google Drive
4. Run this code:

```python
# Mount Google Drive
from google.colab import drive
drive.mount('/content/drive')

# Clone or upload your code
!git clone https://github.com/yourusername/SignBridge.git
# Or upload files manually

# Install dependencies
!pip install mediapipe opencv-python scikit-learn matplotlib pandas tqdm seaborn

# Run preprocessing
!python SignBridge/ai_model/data_preprocessing.py \
    --input /content/drive/MyDrive/ISL_Alphabets \
    --output /content/drive/MyDrive/landmark_data/alphabets

# Run training (with free GPU!)
!python SignBridge/ai_model/train.py \
    --data /content/drive/MyDrive/landmark_data/alphabets \
    --output /content/drive/MyDrive/models/gesture_model.h5 \
    --epochs 50
```

### Option 4: Use Cloud Services

#### AWS SageMaker, Google Cloud AI Platform, or Azure ML
- Upload your code and dataset
- Use their pre-configured Python 3.11 environments
- Train with powerful GPUs

## Quick Check: Which Python Versions Do You Have?

```bash
# Check all Python versions
ls -la /usr/local/bin/python*
ls -la /Library/Frameworks/Python.framework/Versions/

# Check with Homebrew
brew list | grep python
```

## Recommended: Install Python 3.11 Now

```bash
# Install Python 3.11
brew install python@3.11

# Verify installation
python3.11 --version

# Go to ai_model directory
cd ai_model

# Remove old venv
rm -rf venv

# Create new venv with Python 3.11
python3.11 -m venv venv

# Activate
source venv/bin/activate

# Verify Python version in venv
python --version  # Should show 3.11.x

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Now you can train!
python data_preprocessing.py --input ../datasets/ISL_Alphabets --output ../datasets/landmark_data/alphabets
```

## Still Having Issues?

If none of these work, you can:
1. Use the mobile app with backend API (backend can run on a different machine)
2. Use a cloud service for training
3. Ask a friend with Python 3.11 to train the model for you
4. Wait for TensorFlow to support Python 3.14 (usually takes 6-12 months)

## Current Status

- ✅ Your Python: 3.14.2
- ❌ TensorFlow supports: 3.9, 3.10, 3.11
- 🎯 Recommended: Install Python 3.11

Choose Option 1 (Install Python 3.11) for the best experience!
