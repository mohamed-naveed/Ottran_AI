class TrajectoryHistory:
    def __init__(self, max_len=10):
        self.max_len = max_len
        self.history = {}

    def update(self, track_id, position):
        """Update trajectory points for an object."""
        if track_id not in self.history:
            self.history[track_id] = []
        self.history[track_id].append(position)
        if len(self.history[track_id]) > self.max_len:
            self.history[track_id].pop(0)

    def get(self, track_id):
        """Get history points of a tracked object."""
        return self.history.get(track_id, [])

    def clean_inactive(self, active_ids):
        """Remove tracks that are no longer active in the frame."""
        self.history = {k: v for k, v in self.history.items() if k in active_ids}
