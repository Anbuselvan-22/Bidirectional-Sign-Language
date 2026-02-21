"""
Preprocessing utilities for hand landmark extraction
"""
import cv2
import mediapipe as mp
import numpy as np

class HandLandmarkExtractor:
    def __init__(self):
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=2,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
    
    def extract_landmarks(self, image):
        """
        Extract hand landmarks from image
        
        Args:
            image: Input image (numpy array)
        
        Returns:
            List of hand landmarks or None if no hands detected
        """
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        results = self.hands.process(image_rgb)
        
        if not results.multi_hand_landmarks:
            return None
        
        landmarks = []
        for hand_landmarks in results.multi_hand_landmarks:
            hand_data = []
            for landmark in hand_landmarks.landmark:
                hand_data.extend([landmark.x, landmark.y, landmark.z])
            landmarks.append(hand_data)
        
        return np.array(landmarks)
    
    def normalize_landmarks(self, landmarks):
        """
        Normalize landmark coordinates to be position and scale invariant
        
        Args:
            landmarks: Raw landmark coordinates
        
        Returns:
            Normalized landmarks
        """
        # TODO: Implement normalization
        # - Center around wrist
        # - Scale to unit size
        return landmarks
    
    def close(self):
        """Release resources"""
        self.hands.close()
