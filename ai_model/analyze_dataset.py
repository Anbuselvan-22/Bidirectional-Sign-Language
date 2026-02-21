"""
Dataset analysis script
Analyzes the ISL dataset structure and provides statistics
"""
import os
from pathlib import Path
import pandas as pd

def analyze_dataset(dataset_path):
    """
    Analyze dataset structure and provide statistics
    
    Args:
        dataset_path: Path to dataset directory
    """
    dataset_path = Path(dataset_path)
    
    print("=" * 60)
    print("ISL Dataset Analysis")
    print("=" * 60)
    
    # Analyze ISL_Alphabets
    alphabets_path = dataset_path / "ISL_Alphabets"
    if alphabets_path.exists():
        print("\n📝 ISL Alphabets Dataset:")
        alphabet_folders = sorted([f for f in alphabets_path.iterdir() if f.is_dir()])
        total_alphabet_images = 0
        
        for folder in alphabet_folders:
            images = list(folder.glob("*.jpg")) + list(folder.glob("*.png"))
            total_alphabet_images += len(images)
            print(f"  {folder.name}: {len(images)} images")
        
        print(f"\n  Total Alphabet Classes: {len(alphabet_folders)}")
        print(f"  Total Alphabet Images: {total_alphabet_images}")
        print(f"  Average per class: {total_alphabet_images // len(alphabet_folders)}")
    
    # Analyze ISL_Phrases
    phrases_path = dataset_path / "ISL_Phrases"
    if phrases_path.exists():
        print("\n💬 ISL Phrases Dataset:")
        phrase_folders = sorted([f for f in phrases_path.iterdir() if f.is_dir()])
        total_phrase_images = 0
        
        for folder in phrase_folders:
            images = list(folder.glob("*.jpg")) + list(folder.glob("*.png"))
            total_phrase_images += len(images)
            print(f"  {folder.name}: {len(images)} images")
        
        print(f"\n  Total Phrase Classes: {len(phrase_folders)}")
        print(f"  Total Phrase Images: {total_phrase_images}")
        print(f"  Average per class: {total_phrase_images // len(phrase_folders)}")
    
    # Overall statistics
    print("\n" + "=" * 60)
    print("📊 Overall Statistics:")
    print("=" * 60)
    total_classes = len(alphabet_folders) + len(phrase_folders)
    total_images = total_alphabet_images + total_phrase_images
    print(f"  Total Classes: {total_classes}")
    print(f"  Total Images: {total_images}")
    print(f"  Average per class: {total_images // total_classes}")
    
    # Check labels.csv
    labels_path = dataset_path / "labels.csv"
    if labels_path.exists():
        print("\n✅ Labels file found: labels.csv")
        df = pd.read_csv(labels_path)
        print(f"  Total labels: {len(df)}")
        print(f"  Categories: {df['category'].unique().tolist()}")
    else:
        print("\n❌ Labels file not found")
    
    print("\n" + "=" * 60)

if __name__ == "__main__":
    import sys
    
    dataset_path = sys.argv[1] if len(sys.argv) > 1 else "../datasets"
    analyze_dataset(dataset_path)
