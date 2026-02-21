"""
Convert trained Keras model to TensorFlow Lite format (alternative method)
"""
import argparse
import tensorflow as tf
from pathlib import Path
import numpy as np

def convert_to_tflite(model_path, output_path):
    """
    Convert Keras model to TensorFlow Lite using SavedModel intermediate format
    
    Args:
        model_path: Path to trained Keras model (.h5)
        output_path: Output path for TFLite model (.tflite)
    """
    print("=" * 60)
    print("Converting Model to TensorFlow Lite (v2)")
    print("=" * 60)
    
    # Load Keras model
    print(f"\nLoading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    
    print("Model loaded successfully")
    print(f"Input shape: {model.input_shape}")
    print(f"Output shape: {model.output_shape}")
    
    # Save as SavedModel first
    print("\nSaving as SavedModel format...")
    saved_model_dir = Path(model_path).parent / "saved_model_temp"
    model.export(str(saved_model_dir))
    print(f"SavedModel saved to {saved_model_dir}")
    
    # Convert to TFLite
    print("\nConverting to TensorFlow Lite...")
    converter = tf.lite.TFLiteConverter.from_saved_model(str(saved_model_dir))
    
    # Set optimization flags
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    
    tflite_model = converter.convert()
    
    # Save TFLite model
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, 'wb') as f:
        f.write(tflite_model)
    
    # Get model size
    model_size_mb = len(tflite_model) / (1024 * 1024)
    
    print(f"\n✅ TFLite model saved to {output_path}")
    print(f"Model size: {model_size_mb:.2f} MB")
    
    # Test the converted model
    print("\nTesting converted model...")
    test_model(output_path, model.input_shape[1:])
    
    # Clean up temp directory
    import shutil
    shutil.rmtree(saved_model_dir)
    print(f"\nCleaned up temporary files")
    
    print("\n" + "=" * 60)
    print("Conversion complete!")
    print("=" * 60)

def test_model(tflite_path, input_shape):
    """
    Test the converted TFLite model
    
    Args:
        tflite_path: Path to TFLite model
        input_shape: Expected input shape
    """
    # Load TFLite model
    interpreter = tf.lite.Interpreter(model_path=str(tflite_path))
    interpreter.allocate_tensors()
    
    # Get input and output details
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    print(f"Input details: {input_details[0]['shape']}")
    print(f"Output details: {output_details[0]['shape']}")
    
    # Test with random input
    test_input = np.random.randn(1, *input_shape).astype(np.float32)
    interpreter.set_tensor(input_details[0]['index'], test_input)
    
    # Run inference
    interpreter.invoke()
    
    # Get output
    output = interpreter.get_tensor(output_details[0]['index'])
    
    print(f"Test inference successful!")
    print(f"Output shape: {output.shape}")
    print(f"Top prediction: class {np.argmax(output)} with confidence {np.max(output):.4f}")

def main():
    parser = argparse.ArgumentParser(description='Convert Keras model to TensorFlow Lite (v2)')
    parser.add_argument('--model', type=str, required=True, help='Path to Keras model (.h5)')
    parser.add_argument('--output', type=str, required=True, help='Output TFLite model path (.tflite)')
    
    args = parser.parse_args()
    
    convert_to_tflite(args.model, args.output)

if __name__ == "__main__":
    main()
