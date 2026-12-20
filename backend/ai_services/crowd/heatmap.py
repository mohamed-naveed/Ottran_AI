import cv2
import numpy as np

def overlay_heatmap(frame, density_grid, grid_size=50):
    """Applies a colormap heatmap over the video frame based on density."""
    heatmap = np.zeros(frame.shape[:2], dtype=np.uint8)
    rows, cols = len(density_grid), len(density_grid[0])
    
    for y in range(rows):
        for x in range(cols):
            count = density_grid[y][x]
            if count > 0:
                intensity = min(255, count * 50)
                cv2.rectangle(heatmap, 
                              (x * grid_size, y * grid_size),
                              ((x+1) * grid_size, (y+1) * grid_size),
                              intensity, -1)
                
    heatmap_color = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    
    alpha = 0.5
    mask = heatmap > 0
    result = frame.copy()
    for c in range(3):
        result[:, :, c] = np.where(mask, frame[:, :, c] * (1 - alpha) + heatmap_color[:, :, c] * alpha, frame[:, :, c])
        
    return result
