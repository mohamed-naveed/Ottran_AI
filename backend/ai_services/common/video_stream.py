import cv2
import threading
import time

class VideoStream:
    def __init__(self, src=0):
        self.src = src
        self.stream = cv2.VideoCapture(self.src)
        self.grabbed, self.frame = self.stream.read()
        self.stopped = False
        self.lock = threading.Lock()

    def start(self):
        """Starts a background thread to read frames from video source."""
        threading.Thread(target=self.update, args=(), daemon=True).start()
        return self

    def update(self):
        while True:
            if self.stopped:
                return
            grabbed, frame = self.stream.read()
            with self.lock:
                self.grabbed = grabbed
                self.frame = frame
            time.sleep(0.01)

    def read(self):
        """Returns the most recently grabbed frame."""
        with self.lock:
            return self.frame

    def stop(self):
        """Stops the stream capture."""
        self.stopped = True
        self.stream.release()
