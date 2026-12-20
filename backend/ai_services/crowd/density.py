import numpy as np

def calculate_density_grid(frame_shape, tracked_objects, grid_size=50):
    """Calculates spatial density grid mapping objects to layout cells."""
    height, width = frame_shape[:2]
    cols = width // grid_size + 1
    rows = height // grid_size + 1
    density_grid = np.zeros((rows, cols), dtype=np.int32)
    
    for obj in tracked_objects:
        x1, y1, x2, y2 = obj['bbox']
        center_x = (x1 + x2) // 2
        center_y = (y1 + y2) // 2
        grid_x = center_x // grid_size
        grid_y = center_y // grid_size
        
        if 0 <= grid_x < cols and 0 <= grid_y < rows:
            density_grid[grid_y, grid_x] += 1
            
    return density_grid
