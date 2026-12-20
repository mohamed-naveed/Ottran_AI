import threading

class FrameCache:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super(FrameCache, cls).__new__(cls)
                cls._instance.frames = {}
        return cls._instance

    def set_frame(self, camera_id, frame):
        """Sets the latest frame grabbed for the given camera ID."""
        self.frames[camera_id] = frame

    def get_frame(self, camera_id):
        """Returns the latest frame grabbed for the given camera ID."""
        return self.frames.get(camera_id)
