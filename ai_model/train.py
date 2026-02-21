"""
Training script for CNN-LSTM gesture recognition model
"""
import argparse
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
from pathlib import Path
import json
import matplotlib.pyplot as plt

def build_model(input_shape, num_classes):
    """
    Build CNN-LSTM model for gesture recognition
    
    Args:
        input_shape: Shape of input data (features,) for single frame
        num_classes: Number of gesture classes
    
    Returns:
        Compiled Keras model
    """
    model = keras.Sequential([
        # Input layer
        layers.Input(shape=input_shape),
        
        # Reshape for Conv1D (treat landmarks as sequence)
        layers.Reshape((21, 3)),  # 21 landmarks, 3 coordinates each
        
        # CNN layers for spatial feature extraction
        layers.Conv1D(64, 3, activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling1D(2),
        layers.Dropout(0.2),
        
        layers.Conv1D(128, 3, activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling1D(2),
        layers.Dropout(0.2),
        
        layers.Conv1D(256, 3, activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.GlobalAveragePooling1D(),
        
        # Dense layers
        layers.Dense(256, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.4),
        
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        layers.Dense(num_classes, activation='softmax')
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()]
    )
    
    return model

def build_lstm_model(sequence_length, num_features, num_classes):
    """
    Build CNN-LSTM model for temporal gesture recognition
    (For video sequences)
    
    Args:
        sequence_length: Number of frames in sequence
        num_features: Number of features per frame (63 for hand landmarks)
        num_classes: Number of gesture classes
    
    Returns:
        Compiled Keras model
    """
    model = keras.Sequential([
        # Input layer
        layers.Input(shape=(sequence_length, num_features)),
        
        # Reshape for Conv1D
        layers.Reshape((sequence_length, 21, 3)),
        layers.TimeDistributed(layers.Flatten()),
        
        # LSTM layers for temporal modeling
        layers.LSTM(128, return_sequences=True),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        layers.LSTM(64),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        # Dense layers
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        layers.Dense(num_classes, activation='softmax')
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()]
    )
    
    return model

def plot_training_history(history, output_dir):
    """Plot and save training history"""
    fig, axes = plt.subplots(2, 2, figsize=(12, 10))
    
    # Accuracy
    axes[0, 0].plot(history.history['accuracy'], label='Train')
    axes[0, 0].plot(history.history['val_accuracy'], label='Val')
    axes[0, 0].set_title('Model Accuracy')
    axes[0, 0].set_xlabel('Epoch')
    axes[0, 0].set_ylabel('Accuracy')
    axes[0, 0].legend()
    axes[0, 0].grid(True)
    
    # Loss
    axes[0, 1].plot(history.history['loss'], label='Train')
    axes[0, 1].plot(history.history['val_loss'], label='Val')
    axes[0, 1].set_title('Model Loss')
    axes[0, 1].set_xlabel('Epoch')
    axes[0, 1].set_ylabel('Loss')
    axes[0, 1].legend()
    axes[0, 1].grid(True)
    
    # Precision
    axes[1, 0].plot(history.history['precision'], label='Train')
    axes[1, 0].plot(history.history['val_precision'], label='Val')
    axes[1, 0].set_title('Model Precision')
    axes[1, 0].set_xlabel('Epoch')
    axes[1, 0].set_ylabel('Precision')
    axes[1, 0].legend()
    axes[1, 0].grid(True)
    
    # Recall
    axes[1, 1].plot(history.history['recall'], label='Train')
    axes[1, 1].plot(history.history['val_recall'], label='Val')
    axes[1, 1].set_title('Model Recall')
    axes[1, 1].set_xlabel('Epoch')
    axes[1, 1].set_ylabel('Recall')
    axes[1, 1].legend()
    axes[1, 1].grid(True)
    
    plt.tight_layout()
    plt.savefig(Path(output_dir) / 'training_history.png')
    print(f"Training history plot saved to {output_dir}/training_history.png")

def main():
    parser = argparse.ArgumentParser(description='Train gesture recognition model')
    parser.add_argument('--data', type=str, required=True, help='Path to preprocessed data directory')
    parser.add_argument('--output', type=str, required=True, help='Output model path')
    parser.add_argument('--epochs', type=int, default=50, help='Number of training epochs')
    parser.add_argument('--batch-size', type=int, default=32, help='Batch size')
    parser.add_argument('--model-type', type=str, default='cnn', choices=['cnn', 'lstm'], 
                        help='Model type: cnn for static images, lstm for sequences')
    
    args = parser.parse_args()
    
    data_path = Path(args.data)
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    print("=" * 60)
    print("ISL Gesture Recognition Model Training")
    print("=" * 60)
    
    # Load preprocessed data
    print("\nLoading preprocessed data...")
    X_train = np.load(data_path / 'X_train.npy')
    y_train = np.load(data_path / 'y_train.npy')
    X_val = np.load(data_path / 'X_val.npy')
    y_val = np.load(data_path / 'y_val.npy')
    
    # Load label map
    with open(data_path / 'label_map.json', 'r') as f:
        label_map = json.load(f)
    
    num_classes = len(label_map)
    
    print(f"Train samples: {len(X_train)}")
    print(f"Val samples: {len(X_val)}")
    print(f"Number of classes: {num_classes}")
    print(f"Input shape: {X_train.shape[1:]}")
    
    # Convert labels to categorical
    y_train_cat = to_categorical(y_train, num_classes)
    y_val_cat = to_categorical(y_val, num_classes)
    
    # Build model
    print("\nBuilding model...")
    if args.model_type == 'cnn':
        model = build_model(X_train.shape[1:], num_classes)
    else:
        # For LSTM, need sequence data
        print("LSTM model requires sequence data. Using CNN model instead.")
        model = build_model(X_train.shape[1:], num_classes)
    
    model.summary()
    
    # Callbacks
    callbacks = [
        ModelCheckpoint(
            str(output_path),
            monitor='val_accuracy',
            save_best_only=True,
            mode='max',
            verbose=1
        ),
        EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=1e-6,
            verbose=1
        )
    ]
    
    # Train model
    print("\nTraining model...")
    history = model.fit(
        X_train, y_train_cat,
        validation_data=(X_val, y_val_cat),
        epochs=args.epochs,
        batch_size=args.batch_size,
        callbacks=callbacks,
        verbose=1
    )
    
    # Plot training history
    plot_training_history(history, output_path.parent)
    
    # Save final model
    model.save(output_path)
    print(f"\n✅ Model saved to {output_path}")
    
    # Save training config
    config = {
        'num_classes': num_classes,
        'input_shape': X_train.shape[1:],
        'model_type': args.model_type,
        'epochs': args.epochs,
        'batch_size': args.batch_size,
        'label_map': label_map
    }
    
    with open(output_path.parent / 'model_config.json', 'w') as f:
        json.dump(config, f, indent=2)
    
    print(f"Model config saved to {output_path.parent}/model_config.json")
    print("\n" + "=" * 60)
    print("Training complete!")
    print("=" * 60)

if __name__ == "__main__":
    main()
