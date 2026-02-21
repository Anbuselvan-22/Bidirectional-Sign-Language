#!/bin/bash

# SignBridge Setup Script
# This script sets up both the mobile app and AI model environments

set -e  # Exit on error

echo "=================================="
echo "SignBridge Setup"
echo "=================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}Error: Python 3 is not installed${NC}"
    echo "Please install Python 3 from https://www.python.org/"
    exit 1
fi

echo -e "${BLUE}Node.js version: $(node --version)${NC}"
echo -e "${BLUE}Python version: $(python3 --version)${NC}"
echo ""

# Setup Mobile App
echo -e "${GREEN}Setting up Mobile App...${NC}"
cd mobile_app

if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
else
    echo "Dependencies already installed, skipping..."
fi

cd ..
echo -e "${GREEN}✓ Mobile app setup complete${NC}"
echo ""

# Setup AI Model
echo -e "${GREEN}Setting up AI Model Environment...${NC}"
cd ai_model

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

cd ..
echo -e "${GREEN}✓ AI model environment setup complete${NC}"
echo ""

# Setup Backend (optional)
read -p "Do you want to set up the backend? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${GREEN}Setting up Backend...${NC}"
    cd backend
    
    if [ ! -d "venv" ]; then
        echo "Creating Python virtual environment..."
        python3 -m venv venv
    fi
    
    echo "Activating virtual environment..."
    source venv/bin/activate
    
    echo "Installing Python dependencies..."
    pip install --upgrade pip
    pip install -r requirements.txt
    
    cd ..
    echo -e "${GREEN}✓ Backend setup complete${NC}"
fi

echo ""
echo "=================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "=================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Train the AI model:"
echo "   cd ai_model"
echo "   source venv/bin/activate"
echo "   python data_preprocessing.py --input ../datasets/ISL_Alphabets --output ../datasets/landmark_data/alphabets"
echo "   python train.py --data ../datasets/landmark_data/alphabets --output models/gesture_model.h5"
echo ""
echo "2. Run the mobile app:"
echo "   cd mobile_app"
echo "   npm start"
echo ""
echo "3. (Optional) Run the backend:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python app.py"
echo ""
