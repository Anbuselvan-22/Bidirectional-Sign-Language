"""
Evaluate trained model and generate detailed metrics
"""
import argparse
import numpy as np
import tensorflow as tf
from pathlib import Path
import json
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report
from tensorflow.keras.utils import to_categorical

def load_test_data(data_dir):
    """Load test data"""
    data_path = Path(data_dir)
    
    X_test = np.load(data_path / 'X_test.npy')
    y_test = np.load(data_path / 'y_test.npy')
    
    with open(data_path / 'label_map.json', 'r') as f:
        label_map = json.load(f)
    
    with open(data_path / 'preprocessing_config.json', 'r') as f:
        config = json.load(f)
    
    return X_test, y_test, label_map, config

def plot_confusion_matrix(y_true, y_pred, labels, output_path):
    """Plot and save confusion matrix"""
    cm = confusion_matrix(y_true, y_pred)
    
    plt.figure(figsize=(14, 12))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=labels, yticklabels=labels,
                cbar_kws={'label': 'Count'})
    plt.title('Confusion Matrix', fontsize=16, pad=20)
    plt.xlabel('Predicted Label', fontsize=12)
    plt.ylabel('True Label', fontsize=12)
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"Confusion matrix saved to {output_path}")
    plt.close()

def plot_per_class_accuracy(y_true, y_pred, labels, output_path):
    """Plot per-class accuracy"""
    cm = confusion_matrix(y_true, y_pred)
    per_class_acc = cm.diagonal() / cm.sum(axis=1)
    
    plt.figure(figsize=(12, 6))
    bars = plt.bar(range(len(labels)), per_class_acc, color='steelblue', alpha=0.8)
    
    # Color bars based on accuracy
    for i, (bar, acc) in enumerate(zip(bars, per_class_acc)):
        if acc >= 0.95:
            bar.set_color('green')
        elif acc >= 0.85:
            bar.set_color('orange')
        else:
            bar.set_color('red')
    
    plt.xlabel('Gesture Class', fontsize=12)
    plt.ylabel('Accuracy', fontsize=12)
    plt.title('Per-Class Accuracy', fontsize=16, pad=20)
    plt.xticks(range(len(labels)), labels, rotation=45, ha='right')
    plt.ylim([0, 1.05])
    plt.grid(axis='y', alpha=0.3)
    
    # Add accuracy values on top of bars
    for i, acc in enumerate(per_class_acc):
        plt.text(i, acc + 0.02, f'{acc:.2%}', ha='center', va='bottom', fontsize=8)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches='tight')
    print(f"Per-class accuracy plot saved to {output_path}")
    plt.close()
    
    return per_class_acc

def evaluate_model(model_path, test_data_dir, output_dir):
    """
    Evaluate model and generate comprehensive metrics
    
    Args:
        model_path: Path to trained model
        test_data_dir: Directory with test data
        output_dir: Directory to save evaluation results
    """
    print("=" * 60)
    print("Model Evaluation")
    print("=" * 60)
    
    # Load model
    print(f"\nLoading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    
    # Load test data
    print(f"Loading test data from {test_data_dir}...")
    X_test, y_test, label_map, config = load_test_data(test_data_dir)
    
    # Reshape data
    image_size = config['target_size'][0]
    X_test = X_test.reshape(-1, image_size, image_size, 1)
    num_classes = config['num_classes']
    
    print(f"\nTest set: {X_test.shape}")
    print(f"Classes: {num_classes}")
    
    # Create output directory
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    # Make predictions
    print("\nMaking predictions...")
    y_pred_probs = model.predict(X_test, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)
    
    # Calculate overall accuracy
    accuracy = np.mean(y_pred == y_test)
    print(f"\nOverall Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    
    # Get label names
    label_names = [label_map[str(i)] for i in range(num_classes)]
    
    # Generate classification report
    print("\n" + "=" * 60)
    print("Classification Report")
    print("=" * 60)
    report = classification_report(y_test, y_pred, target_names=label_names, digits=4)
    print(report)
    
    # Save classification report
    report_path = output_path / 'classification_report.txt'
    with open(report_path, 'w') as f:
        f.write("Classification Report\n")
        f.write("=" * 60 + "\n\n")
        f.write(report)
    print(f"\nClassification report saved to {report_path}")
    
    # Plot confusion matrix
    print("\nGenerating confusion matrix...")
    cm_path = output_path / 'confusion_matrix.png'
    plot_confusion_matrix(y_test, y_pred, label_names, cm_path)
    
    # Plot per-class accuracy
    print("Generating per-class accuracy plot...")
    acc_path = output_path / 'per_class_accuracy.png'
    per_class_acc = plot_per_class_accuracy(y_test, y_pred, label_names, acc_path)
    
    # Find best and worst performing classes
    best_idx = np.argmax(per_class_acc)
    worst_idx = np.argmin(per_class_acc)
    
    print("\n" + "=" * 60)
    print("Performance Summary")
    print("=" * 60)
    print(f"Best performing class: {label_names[best_idx]} ({per_class_acc[best_idx]:.2%})")
    print(f"Worst performing class: {label_names[worst_idx]} ({per_class_acc[worst_idx]:.2%})")
    print(f"Average per-class accuracy: {np.mean(per_class_acc):.2%}")
    print(f"Standard deviation: {np.std(per_class_acc):.2%}")
    
    # Save evaluation summary
    summary = {
        'overall_accuracy': float(accuracy),
        'per_class_accuracy': {label_names[i]: float(per_class_acc[i]) for i in range(num_classes)},
        'best_class': label_names[best_idx],
        'best_accuracy': float(per_class_acc[best_idx]),
        'worst_class': label_names[worst_idx],
        'worst_accuracy': float(per_class_acc[worst_idx]),
        'mean_accuracy': float(np.mean(per_class_acc)),
        'std_accuracy': float(np.std(per_class_acc))
    }
    
    summary_path = output_path / 'evaluation_summary.json'
    with open(summary_path, 'w') as f:
        json.dump(summary, f, indent=2)
    print(f"\nEvaluation summary saved to {summary_path}")
    
    print("\n" + "=" * 60)
    print("✅ Evaluation complete!")
    print("=" * 60)

def main():
    parser = argparse.ArgumentParser(description='Evaluate gesture recognition model')
    parser.add_argument('--model', type=str, required=True, help='Path to trained model (.h5)')
    parser.add_argument('--test-data', type=str, required=True, help='Test data directory')
    parser.add_argument('--output', type=str, default='models/evaluation', help='Output directory')
    
    args = parser.parse_args()
    
    evaluate_model(args.model, args.test_data, args.output)

if __name__ == "__main__":
    main()
