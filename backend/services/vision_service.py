import cv2
import numpy as np

# Load Haar cascades provided out of the box by OpenCV
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')

def analyze_frame(image_bytes: bytes) -> dict:
    """
    Analyzes an image frame using OpenCV Haar Cascades for basic heuristic detection.
    Returns a dict with confidence_score and attention_score.
    """
    # Default scores tracking face presence and eye contact
    result = {
        "confidence_score": 0.0,
        "attention_score": 0.0
    }
    
    try:
        # Convert bytes to numpy array then decode to OpenCV image format
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            return result
            
        # Convert to grayscale to boost cascade performance
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Detect faces
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.3, minNeighbors=5)
        
        if len(faces) > 0:
            # Face found -> full confidence
            result["confidence_score"] = 100.0
            
            # Analyze the primary/largest face (typically the first one detected)
            (x, y, w, h) = faces[0]
            roi_gray = gray[y:y+h, x:x+w]
            
            # Detect eyes within the face ROI
            eyes = eye_cascade.detectMultiScale(roi_gray, scaleFactor=1.1, minNeighbors=3)
            
            if len(eyes) >= 2:
                # Both eyes detected (looking at camera)
                result["attention_score"] = 100.0
            elif len(eyes) == 1:
                # One eye detected (might be glancing away or obstructed)
                result["attention_score"] = 50.0
            else:
                # No eyes detected (looking away completely or closed)
                result["attention_score"] = 0.0
                
    except Exception as e:
        print(f"Error in vision processing: {e}")
        
    return result
