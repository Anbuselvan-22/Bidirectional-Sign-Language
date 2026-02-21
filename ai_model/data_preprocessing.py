"""
Data preprocessing pipeline for ISL gesture images
Extracts hand landmarks using MediaPipe and normalizes coordinates
"""
import argparse
import os
import cv2
import numpy as np
from pathlib import Path
import json
from sklearn.model_selection import train_test_split
from tqdm import tqdm
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

class ISLPreprocessor:
    def __init__(self):
        # Use MediaPipe's new task-based API
        base_options = python.BaseOptions(model_asset_path=None)
        options = vision.HandLandmarkerOptions(
            base_options=base_options,
            num_hands=2,
            min_hand_detection_confidence=0.5,
            min_hand_presence_confidence=0.5,
            min_tracking_confidence=0.5
        )
        self.detector = vision.HandLandmarker.create_from_options(options)
    
    def extract_landmarks(self, image_path):
        """
        Extract hand landmarks from image using MediaPipe
        
        Args:
            image_path: Path to gesture image
        
        Returns:
            Dictionary with landmarks and metadata, or None if no hands detected
        """
        try:
            image = cv2.imread(str(image_path))
            if image is None:
                return None
            
            # Convert BGR to RGB
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Create MediaPipe Image
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=image_rgb)
            
            # Detect hand landmarks
            detection_result = self.detector.detect(mp_image)
            
            if not detection_result.hand_landmarks:
                return None
            
            landmarks_data = []
            for idx, hand_landmarks in enumerate(detection_result.hand_landmarks):
                hand_data = []
                for landmark in hand_landmarks:
                    hand_data.extend([landmark.x, landmark.y, landmark.z])
                
                # Get handedness if available
                handedness = "Unknown"
                if detection_result.handedness and idx < len(detection_result.handedness):
                    handedness = detection_result.handedness[idx][0].category_name
                
                landmarks_data.append({
                    'landmarks': hand_data,
                    'handedness': handedness
                })
            
            return landmarks_data
        except Exception as e:
            print(f"Error processing {image_path}: {e}")
            return None
    
    def normalize_landmarks(self, landmarks):
        """
        Normalize landmark coordinates to be position and scale invariant
        
        Args:
            landmarks: Raw landmark coordinates (63 values: 21 points × 3 dimensions)
        
        Returns:
            Normalized landmarks
        """
        landmarks = np.array(landmarks).reshape(-1, 3)
        
        # Center around wrist (landmark 0)
        wrist = landmarks[0]
        centered = landmarks - wrist
        
        # Scale to unit size based on hand span
        hand_span = np.max(np.linalg.norm(centered, axis=1))
        if hand_span > 0:
            normalized = centered / hand_span
        else:
            normalized = centered
        
        return normalized.flatten().tolist()
    
    def process_dataset(self, input_dir, output_dir, test_size=0.2, val_size=0.1):
        """
        Process entire dataset: extract landmarks, normalize, and split
        
        Args:
            input_dir: Input directory with gesture folders
            output_dir: Output directory for preprocessed data
            test_size: Proportion of data for test set
            val_size: Proportion of training data for validation set
        """
        input_path = Path(input_dir)
        output_path = Path(output_dir)
        output_path.mkdir(parents=True, exist_ok=True)
        
        # Collect all gesture folders
        gesture_folders = [f for f in input_path.iterdir() if f.is_dir()]
        
        all_data = []
        all_labels = []
        label_map = {}
        
        print(f"\nProcessing {len(gesture_folders)} gesture classes...")
        
        for gesture_idx, gesture_folder in enumerate(tqdm(gesture_folders)):
            gesture_name = gesture_folder.name
            label_map[gesture_idx] = gesture_name
            
            # Get all images in folder
            image_files = list(gesture_folder.glob("*.jpg")) + list(gesture_folder.glob("*.png"))
            
            for image_file in image_files:
                landmarks_data = self.extract_landmarks(image_file)
                
                if landmarks_data:
                    # Use first hand's landmarks (or combine if needed)
                    landmarks = landmarks_data[0]['landmarks']
                    normalized = self.normalize_landmarks(landmarks)
                    
                    all_data.append(normalized)
                    all_labels.append(gesture_idx)
        
        print(f"\nSuccessfully processed {len(all_data)} images")
        print(f"Failed to process {sum(len(list(f.glob('*.jpg')) + list(f.glob('*.png'))) for f in gesture_folders) - len(all_data)} images")
        
        # Convert to numpy arrays
        X = np.array(all_data)
        y = np.array(all_labels)
        
        # Split into train, val, test
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )
        
        X_train, X_val, y_train, y_val = train_test_split(
            X_train, y_train, test_size=val_size, random_state=42, stratify=y_train
        )
        
        # Save preprocessed data
        np.save(output_path / 'X_train.npy', X_train)
        np.save(output_path / 'y_train.npy', y_train)
        np.save(output_path / 'X_val.npy', X_val)
        np.save(output_path / 'y_val.npy', y_val)
        np.save(output_path / 'X_test.npy', X_test)
        np.save(output_path / 'y_test.npy', y_test)
        
        # Save label map
        with open(output_path / 'label_map.json', 'w') as f:
            json.dump(label_map, f, indent=2)
        
        print(f"\nDataset split:")
        print(f"  Train: {len(X_train)} samples")
        print(f"  Val:   {len(X_val)} samples")
        print(f"  Test:  {len(X_test)} samples")
        print(f"\nSaved to {output_path}")
    
    def close(self):
        """Release resources"""
        self.detector.close()

def main():
    parser = argparse.ArgumentParser(description='Preprocess ISL gesture images')
    parser.add_argument('--input', type=str, required=True, help='Input image directory')
    parser.add_argument('--output', type=str, required=True, help='Output landmark directory')
    parser.add_argument('--test-size', type=float, default=0.2, help='Test set proportion')
    parser.add_argument('--val-size', type=float, default=0.1, help='Validation set proportion')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("ISL Dataset Preprocessing")
    print("=" * 60)
    print(f"Input:  {args.input}")
    print(f"Output: {args.output}")
    
    preprocessor = ISLPreprocessor()
    preprocessor.process_dataset(
        args.input,
        args.output,
        test_size=args.test_size,
        val_size=args.val_size
    )
    preprocessor.close()
    
    print("\n✅ Preprocessing complete!")

if __name__ == "__main__":
    main()
