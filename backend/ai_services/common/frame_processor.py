import cv2

def resize_frame(frame, width=640, height=None):
    """Resize frame keeping aspect ratio or explicitly to width/height."""
    if height is None:
        h, w = frame.shape[:2]
        ratio = width / w
        height = int(h * ratio)
    return cv2.resize(frame, (width, height))

def preprocess_frame(frame):
    """Preprocess frame before passing to detectors."""
    # Resize frame to standard width of 640 to speed up execution
    if frame.shape[1] > 640:
        frame = resize_frame(frame, width=640)
    return frame
