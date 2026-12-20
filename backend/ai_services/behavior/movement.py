import numpy as np

def calculate_distance(p1, p2):
    """Calculates Euclidean distance between two points."""
    return float(np.sqrt((p1[0] - p2[0])**2 + (p1[1] - p2[1])**2))

def calculate_velocity(positions, interval=5):
    """Calculates velocity based on positions list and point interval."""
    if len(positions) < interval:
        return 0.0
    p1 = positions[-interval]
    p2 = positions[-1]
    return calculate_distance(p1, p2)
