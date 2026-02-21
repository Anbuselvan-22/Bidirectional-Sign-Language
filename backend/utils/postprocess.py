"""
Postprocessing utilities for model outputs
"""
import numpy as np

def format_prediction(prediction, class_labels, top_k=3):
    """
    Format model prediction output
    
    Args:
        prediction: Model output probabilities
        class_labels: List of gesture class labels
        top_k: Number of top predictions to return
    
    Returns:
        Formatted prediction with label and confidence
    """
    # Get top-k predictions
    top_indices = np.argsort(prediction)[-top_k:][::-1]
    
    result = {
        'label': class_labels[top_indices[0]],
        'confidence': float(prediction[top_indices[0]]),
        'alternatives': [
            {
                'label': class_labels[idx],
                'confidence': float(prediction[idx])
            }
            for idx in top_indices[1:]
        ]
    }
    
    return result

def apply_confidence_threshold(prediction, threshold=0.7):
    """
    Apply confidence threshold to prediction
    
    Args:
        prediction: Prediction result
        threshold: Minimum confidence threshold
    
    Returns:
        Prediction if above threshold, None otherwise
    """
    if prediction['confidence'] >= threshold:
        return prediction
    return None

def smooth_predictions(predictions, window_size=5):
    """
    Smooth predictions over time using sliding window
    
    Args:
        predictions: List of recent predictions
        window_size: Size of smoothing window
    
    Returns:
        Smoothed prediction
    """
    if len(predictions) < window_size:
        return predictions[-1]
    
    # TODO: Implement temporal smoothing
    # - Majority voting
    # - Weighted average
    
    return predictions[-1]
