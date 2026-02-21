"""
Evaluation script for gesture recognition model
"""
import argparse
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
import json

def evaluate_model(model_path, test_data_path):
    """
    Evaluate trained model on test set
    
    Args:
        model_path: Path to trained model
        test_data_path: Path to test data directory
    
    Returns:
        Dictionary with accuracy, precision, recall metrics
    """
    print("=" * 60)
    print("Model Evaluation")
    print("=" * 60)
    
    # Load model
    print(f"\nLoading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    print("Model loaded successfully")
    
    # Load test data
    print(f"\nLoading test data from {test_data_path}...")
    test_path = Path(test_data_path)
    X_test = np.load(test_path / 'X_test.npy')
    y_test = np.load(test_path / 'y_test.npy')
    
    # Load label map
    with open(test_path / 'label_map.json', 'r') as f:
        label_map = json.load(f)
    
    num_classes = len(label_map)
    print(f"Test samples: {len(X_test)}")
    print(f"Number of classes: {num_classes}")
    
    # Convert labels to categorical
    y_test_cat = tf.keras.utils.to_categorical(y_test, num_classes)
    
    # Evaluate model
    print("\nEvaluating model...")
    results = model.evaluate(X_test, y_test_cat, verbose=1)
    
    # Get predictions
    print("\nGenerating predictions...")
    y_pred_probs = model.predict(X_test, verbose=1)
    y_pred = np.argmax(y_pred_probs, axis=1)
    
    # Calculate metrics
    metrics = {
        'loss': results[0],
        'accuracy': results[1],
        'precision': results[2] if len(results) > 2 else 0,
        'recall': results[3] if len(results) > 3 else 0
    }
    
    # Print results
    print("\n" + "=" * 60)
    print("Evaluation Results")
    print("=" * 60)
    print(f"Loss:      {metrics['loss']:.4f}")
    print(f"Accuracy:  {metrics['accuracy']:.4f}")
    print(f"Precision: {metrics['precision']:.4f}")
    print(f"Recall:    {metrics['recall']:.4f}")
    
    # Classification report
    print("\n" + "=" * 60)
    print("Classification Report")
    print("=" * 60)
    
    # Get label names
    label_names = [label_map[str(i)] for i in range(num_classes)]
    
    report = classification_report(
        y_test, 
        y_pred, 
        target_names=label_names,
        zero_division=0
    )
    print(report)
    
    # Confusion matrix
    print("\nGenerating confusion matrix...")
    cm = confusion_matrix(y_test, y_pred)
    
    return metrics, cm, label_names

def plot_confusion_matrix(cm, labels, output_path):
    """
    Plot and save confusion matrix
    
    Args:
        cm: Confusion matrix
        labels: Class labels
        output_path: Output directory
    """
    plt.figure(figsize=(max(12, len(labels) * 0.5), max(10, len(labels) * 0.4)))
    
    # Normalize confusion matrix
    cm_normalized = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
    
    # Plot
    sns.heatmap(
        cm_normalized,
        annot=False,
        fmt='.2f',
        cmap='Blues',
        xticklabels=labels,
        yticklabels=labels,
        cbar_kws={'label': 'Normalized Count'}
    )
    
    plt.title('Confusion Matrix (Normalized)')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    
    output_file = Path(output_path) / 'confusion_matrix.png'
    plt.savefig(output_file, dpi=150, bbox_inches='tight')
    print(f"Confusion matrix saved to {output_file}")
    plt.close()

def plot_per_class_accuracy(cm, labels, output_path):
    """
    Plot per-class accuracy
    
    Args:
        cm: Confusion matrix
        labels: Class labels
        output_path: Output directory
    """
    # Calculate per-class accuracy
    per_class_acc = cm.diagonal() / cm.sum(axis=1)
    
    # Sort by accuracy
    sorted_indices = np.argsort(per_class_acc)
    sorted_labels = [labels[i] for i in sorted_indices]
    sorted_acc = per_class_acc[sorted_indices]
    
    # Plot
    plt.figure(figsize=(12, max(8, len(labels) * 0.3)))
    colors = ['red' if acc < 0.7 else 'orange' if acc < 0.85 else 'green' for acc in sorted_acc]
    
    plt.barh(range(len(sorted_labels)), sorted_acc, color=colors, alpha=0.7)
    plt.yticks(range(len(sorted_labels)), sorted_labels)
    plt.xlabel('Accuracy')
    plt.title('Per-Class Accuracy')
    plt.axvline(x=0.7, color='red', linestyle='--', label='70% threshold')
    plt.axvline(x=0.85, color='orange', linestyle='--', label='85% threshold')
    plt.legend()
    plt.grid(axis='x', alpha=0.3)
    plt.tight_layout()
    
    output_file = Path(output_path) / 'per_class_accuracy.png'
    plt.savefig(output_file, dpi=150, bbox_inches='tight')
    print(f"Per-class accuracy plot saved to {output_file}")
    plt.close()

def main():
    parser = argparse.ArgumentParser(description='Evaluate gesture recognition model')
    parser.add_argument('--model', type=str, required=True, help='Path to trained model')
    parser.add_argument('--test-data', type=str, required=True, help='Path to test data directory')
    parser.add_argument('--output', type=str, default=None, help='Output directory for plots')
    
    args = parser.parse_args()
    
    # Set output directory
    if args.output is None:
        args.output = Path(args.model).parent
    
    # Evaluate model
    metrics, cm, labels = evaluate_model(args.model, args.test_data)
    
    # Plot confusion matrix
    plot_confusion_matrix(cm, labels, args.output)
    
    # Plot per-class accuracy
    plot_per_class_accuracy(cm, labels, args.output)
    
    # Save metrics
    metrics_file = Path(args.output) / 'evaluation_metrics.json'
    with open(metrics_file, 'w') as f:
        json.dump(metrics, f, indent=2)
    print(f"\nMetrics saved to {metrics_file}")
    
    print("\n" + "=" * 60)
    print("Evaluation complete!")
    print("=" * 60)

if __name__ == "__main__":
    main()
