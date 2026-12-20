from ai_services.crowd.counter import count_tracked_objects
from ai_services.crowd.density import calculate_density_grid
from ai_services.crowd.heatmap import overlay_heatmap
from ai_services.crowd.occupancy import evaluate_occupancy

class CrowdAnalyzer:
    def __init__(self, grid_size=50):
        self.grid_size = grid_size
        
    def analyze(self, frame_shape, tracked_objects):
        """
        Calculates crowd count and density/heatmap.
        Returns total count and density grid.
        """
        count = count_tracked_objects(tracked_objects)
        density_grid = calculate_density_grid(frame_shape, tracked_objects, self.grid_size)
        
        return {
            "total_count": count,
            "density": density_grid.tolist()
        }

    def generate_heatmap(self, frame, density_grid):
        """
        Overlays a heatmap based on density grid.
        """
        return overlay_heatmap(frame, density_grid, self.grid_size)
