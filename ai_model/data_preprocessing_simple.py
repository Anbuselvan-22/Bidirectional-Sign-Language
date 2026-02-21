"""
Simplified data preprocessing pipeline for ISL gesture images
Uses image features directly without MediaPipe landmarks
"""
import argparse
import os
import cv2
import numpy as np
from pathlib import Path
import json
from sklearn.model_selection import train_test_split
from tqdm import tqdm

class ISLPreprocessor:
    def __init__(self, target_size=(64, 64)):
        self.target_size = target_size
    
    def preprocess_image(self, image_path):
        """
        Preprocess image: resize, normalize, convert to grayscale
        
        Args:
            image_path: Path to gesture image
        
        Returns:
            Flattened image array, or None if error
        """
        try:
            image = cv2.imread(str(image_path))
            if image is None:
                return None
            
            # Convert to grayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Resize to target size
            resized = cv2.resize(gray, self.target_size)
            
            # Normalize to [0, 1]
            normalized = resized.astype(np.float32) / 255.0
            
            # Flatten
            flattened = normalized.flatten()
            
            return flattened
        except Exception as e:
            print(f"Error processing {image_path}: {e}")
            return None
    
    def process_dataset(self, input_dir, output_dir, test_size=0.2, val_size=0.1):
        """
        Process entire dataset: preprocess images and split
        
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
        gesture_folders = sorted([f for f in input_path.iterdir() if f.is_dir()])
        
        all_data = []
        all_labels = []
        label_map = {}
        
        print(f"\nProcessing {len(gesture_folders)} gesture classes...")
        print(f"Target image size: {self.target_size}")
        print(f"Feature vector size: {self.target_size[0] * self.target_size[1]}")
        
        for gesture_idx, gesture_folder in enumerate(tqdm(gesture_folders, desc="Processing gestures")):
            gesture_name = gesture_folder.name
            label_map[gesture_idx] = gesture_name
            
            # Get all images in folder
            image_files = list(gesture_folder.glob("*.jpg")) + list(gesture_folder.glob("*.png"))
            
            processed_count = 0
            for image_file in image_files:
                features = self.preprocess_image(image_file)
                
                if features is not None:
                    all_data.append(features)
                    all_labels.append(gesture_idx)
                    processed_count += 1
            
            if processed_count == 0:
                print(f"\nWarning: No images processed for class '{gesture_name}'")
        
        total_images = sum(len(list(f.glob('*.jpg')) + list(f.glob('*.png'))) for f in gesture_folders)
        print(f"\nSuccessfully processed {len(all_data)} / {total_images} images")
        
        if len(all_data) == 0:
            print("Error: No images were successfully processed!")
            return
        
        # Convert to numpy arrays
        X = np.array(all_data)
        y = np.array(all_labels)
        
        print(f"\nData shape: {X.shape}")
        print(f"Labels shape: {y.shape}")
        print(f"Number of classes: {len(label_map)}")
        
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
        
        # Save preprocessing config
        config = {
            'target_size': self.target_size,
            'feature_size': self.target_size[0] * self.target_size[1],
            'num_classes': len(label_map)
        }
        with open(output_path / 'preprocessing_config.json', 'w') as f:
            json.dump(config, f, indent=2)
        
        print(f"\nDataset split:")
        print(f"  Train: {len(X_train)} samples ({len(X_train)/len(X)*100:.1f}%)")
        print(f"  Val:   {len(X_val)} samples ({len(X_val)/len(X)*100:.1f}%)")
        print(f"  Test:  {len(X_test)} samples ({len(X_test)/len(X)*100:.1f}%)")
        print(f"\nSaved to {output_path}")

def main():
    parser = argparse.ArgumentParser(description='Preprocess ISL gesture images')
    parser.add_argument('--input', type=str, required=True, help='Input image directory')
    parser.add_argument('--output', type=str, required=True, help='Output data directory')
    parser.add_argument('--test-size', type=float, default=0.2, help='Test set proportion')
    parser.add_argument('--val-size', type=float, default=0.1, help='Validation set proportion')
    parser.add_argument('--image-size', type=int, default=64, help='Target image size (square)')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("ISL Dataset Preprocessing (Simplified)")
    print("=" * 60)
    print(f"Input:  {args.input}")
    print(f"Output: {args.output}")
    
    preprocessor = ISLPreprocessor(target_size=(args.image_size, args.image_size))
    preprocessor.process_dataset(
        args.input,
        args.output,
        test_size=args.test_size,
        val_size=args.val_size
    )
    
    print("\n✅ Preprocessing complete!")

if __name__ == "__main__":
    main()
