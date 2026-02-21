# SignBridge Datasets

This directory contains ISL gesture datasets for training and evaluation.

## Structure

```
datasets/
├── ISL_images/          # Raw gesture images
│   ├── gesture_1/
│   ├── gesture_2/
│   └── ...
├── landmark_data/       # Preprocessed landmark data
│   ├── train/
│   ├── val/
│   └── test/
└── labels.csv           # Gesture labels mapping
```

## Dataset Requirements

- Minimum 50 distinct ISL gestures
- Multiple samples per gesture (recommended: 100+ per gesture)
- Diverse hand sizes, skin tones, and lighting conditions
- Images should be clear with hands visible

## Data Collection

1. Capture gesture images using camera
2. Organize by gesture label in separate folders
3. Run preprocessing pipeline to extract landmarks
4. Use preprocessed landmarks for model training

## Labels Format

`labels.csv` should contain:
```csv
gesture_id,gesture_name,description
1,hello,Greeting gesture
2,thank_you,Gratitude gesture
...
```

## Sources

- Custom collected ISL gesture images
- Public ISL datasets (if available)
- Synthetic data augmentation
