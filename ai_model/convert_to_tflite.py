"""
Convert trained Keras model to TensorFlow Lite format for mobile deployment
"""
import argparse
import tensorflow as tf
from pathlib import Path
import json

def convert_to_tflite(model_path, output_path, quantize=True):
    """
    Convert Keras model to TensorFlow Lite
    
    Args:
        model_path: Path to trained Keras model (.h5)
        output_path: Output path for TFLite model (.tflite)
        quantize: Whether to apply quantization for smaller model size
    """
    print("=" * 60)
    print("Converting Model to TensorFlow Lite")
    print("=" * 60)
    
    # Load Keras model
    print(f"\nLoading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    
    print("Model loaded successfully")
    print(f"Input shape: {model.input_shape}")
    print(f"Output shape: {model.output_shape}")
    
    # Convert to TFLite
    print("\nConverting to TensorFlow Lite...")
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    
    if quantize:
        print("Applying quantization for smaller model size...")
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        # Optional: Use float16 quantization for better accuracy
        converter.target_spec.supported_types = [tf.float16]
    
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
    import numpy as np
    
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
    parser = argparse.ArgumentParser(description='Convert Keras model to TensorFlow Lite')
    parser.add_argument('--model', type=str, required=True, help='Path to Keras model (.h5)')
    parser.add_argument('--output', type=str, required=True, help='Output TFLite model path (.tflite)')
    parser.add_argument('--no-quantize', action='store_true', help='Disable quantization')
    
    args = parser.parse_args()
    
    convert_to_tflite(
        args.model,
        args.output,
        quantize=not args.no_quantize
    )

if __name__ == "__main__":
    main()
