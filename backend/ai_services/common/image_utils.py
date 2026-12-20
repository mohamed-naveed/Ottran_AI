import cv2
import base64

def encode_jpeg(frame):
    """Encode OpenCV image matrix to JPEG bytes."""
    ret, buffer = cv2.imencode('.jpg', frame)
    if not ret:
        return None
    return buffer.tobytes()

def image_to_base64(frame):
    """Convert OpenCV frame to base64 string (useful for JSON APIs)."""
    jpeg_bytes = encode_jpeg(frame)
    if jpeg_bytes is None:
        return ""
    return base64.b64encode(jpeg_bytes).decode('utf-8')
