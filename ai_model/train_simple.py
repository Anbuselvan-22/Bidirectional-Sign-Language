"""
Training script for CNN gesture recognition model (simplified)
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
    Build CNN model for gesture recognition
    
    Args:
        input_shape: Shape of input data (height, width, channels)
        num_classes: Number of gesture classes
    
    Returns:
        Compiled Keras model
    """
    model = keras.Sequential([
        # Input layer
        layers.Input(shape=input_shape),
        
        # CNN layers for feature extraction
        layers.Conv2D(32, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        layers.Conv2D(64, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        layers.Conv2D(128, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        layers.Conv2D(256, (3, 3), activation='relu', padding='same'),
        layers.BatchNormalization(),
        layers.GlobalAveragePooling2D(),
        
        # Dense layers
        layers.Dense(512, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        layers.Dense(256, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.5),
        
        # Output layer
        layers.Dense(num_classes, activation='softmax')
    ])
    
    return model

def load_data(data_dir):
    """
    Load preprocessed data
    
    Args:
        data_dir: Directory containing preprocessed .npy files
    
    Returns:
        Tuple of (X_train, y_train, X_val, y_val, X_test, y_test, label_map, config)
    """
    data_path = Path(data_dir)
    
    X_train = np.load(data_path / 'X_train.npy')
    y_train = np.load(data_path / 'y_train.npy')
    X_val = np.load(data_path / 'X_val.npy')
    y_val = np.load(data_path / 'y_val.npy')
    X_test = np.load(data_path / 'X_test.npy')
    y_test = np.load(data_path / 'y_test.npy')
    
    with open(data_path / 'label_map.json', 'r') as f:
        label_map = json.load(f)
    
    with open(data_path / 'preprocessing_config.json', 'r') as f:
        config = json.load(f)
    
    return X_train, y_train, X_val, y_val, X_test, y_test, label_map, config

def plot_training_history(history, output_path):
    """
    Plot and save training history
    
    Args:
        history: Keras training history object
        output_path: Path to save plot
    """
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
    
    # Plot accuracy
    ax1.plot(history.history['accuracy'], label='Train')
    ax1.plot(history.history['val_accuracy'], label='Validation')
    ax1.set_title('Model Accuracy')
    ax1.set_xlabel('Epoch')
    ax1.set_ylabel('Accuracy')
    ax1.legend()
    ax1.grid(True)
    
    # Plot loss
    ax2.plot(history.history['loss'], label='Train')
    ax2.plot(history.history['val_loss'], label='Validation')
    ax2.set_title('Model Loss')
    ax2.set_xlabel('Epoch')
    ax2.set_ylabel('Loss')
    ax2.legend()
    ax2.grid(True)
    
    plt.tight_layout()
    plt.savefig(output_path)
    print(f"Training history plot saved to {output_path}")

def train_model(data_dir, output_model, epochs=50, batch_size=32):
    """
    Train gesture recognition model
    
    Args:
        data_dir: Directory with preprocessed data
        output_model: Path to save trained model
        epochs: Number of training epochs
        batch_size: Batch size for training
    """
    print("=" * 60)
    print("Loading data...")
    print("=" * 60)
    
    X_train, y_train, X_val, y_val, X_test, y_test, label_map, config = load_data(data_dir)
    
    # Reshape data for CNN (add channel dimension)
    image_size = config['target_size'][0]
    X_train = X_train.reshape(-1, image_size, image_size, 1)
    X_val = X_val.reshape(-1, image_size, image_size, 1)
    X_test = X_test.reshape(-1, image_size, image_size, 1)
    
    num_classes = config['num_classes']
    
    print(f"\nDataset info:")
    print(f"  Train: {X_train.shape}")
    print(f"  Val:   {X_val.shape}")
    print(f"  Test:  {X_test.shape}")
    print(f"  Classes: {num_classes}")
    
    # Convert labels to categorical
    y_train_cat = to_categorical(y_train, num_classes)
    y_val_cat = to_categorical(y_val, num_classes)
    y_test_cat = to_categorical(y_test, num_classes)
    
    print("\n" + "=" * 60)
    print("Building model...")
    print("=" * 60)
    
    model = build_model(input_shape=(image_size, image_size, 1), num_classes=num_classes)
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    print(model.summary())
    
    # Create output directory
    output_path = Path(output_model)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    # Callbacks
    callbacks = [
        ModelCheckpoint(
            output_model,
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
            min_lr=1e-7,
            verbose=1
        )
    ]
    
    print("\n" + "=" * 60)
    print("Training model...")
    print("=" * 60)
    
    history = model.fit(
        X_train, y_train_cat,
        validation_data=(X_val, y_val_cat),
        epochs=epochs,
        batch_size=batch_size,
        callbacks=callbacks,
        verbose=1
    )
    
    print("\n" + "=" * 60)
    print("Evaluating model...")
    print("=" * 60)
    
    # Evaluate on test set
    test_loss, test_accuracy = model.evaluate(X_test, y_test_cat, verbose=0)
    print(f"\nTest accuracy: {test_accuracy:.4f}")
    print(f"Test loss: {test_loss:.4f}")
    
    # Plot training history
    plot_path = output_path.parent / 'training_history.png'
    plot_training_history(history, plot_path)
    
    # Save model config
    model_config = {
        'num_classes': num_classes,
        'input_shape': [image_size, image_size, 1],
        'test_accuracy': float(test_accuracy),
        'test_loss': float(test_loss),
        'label_map': label_map
    }
    
    config_path = output_path.parent / 'model_config.json'
    with open(config_path, 'w') as f:
        json.dump(model_config, f, indent=2)
    
    print(f"\nModel saved to {output_model}")
    print(f"Config saved to {config_path}")
    print("\n✅ Training complete!")

def main():
    parser = argparse.ArgumentParser(description='Train ISL gesture recognition model')
    parser.add_argument('--data', type=str, required=True, help='Preprocessed data directory')
    parser.add_argument('--output', type=str, required=True, help='Output model path (.h5)')
    parser.add_argument('--epochs', type=int, default=50, help='Number of epochs')
    parser.add_argument('--batch-size', type=int, default=32, help='Batch size')
    
    args = parser.parse_args()
    
    train_model(
        data_dir=args.data,
        output_model=args.output,
        epochs=args.epochs,
        batch_size=args.batch_size
    )

if __name__ == "__main__":
    main()
