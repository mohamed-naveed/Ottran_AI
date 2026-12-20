class ByteTracker:
    def __init__(self, track_thresh=0.5, track_buffer=30, match_thresh=0.8):
        self.track_thresh = track_thresh
        self.track_buffer = track_buffer
        self.match_thresh = match_thresh
        self.tracks = {}
        self.next_id = 1

    def update(self, detections):
        """
        Takes detections and assigns tracking IDs (simple naively incremented ID tracker).
        In the main streaming pipeline, Ultralytics model.track is used for robust ByteTrack tracking.
        """
        tracked_objects = []
        for det in detections:
            det['track_id'] = self.next_id
            self.next_id += 1
            tracked_objects.append(det)
            
        return tracked_objects
