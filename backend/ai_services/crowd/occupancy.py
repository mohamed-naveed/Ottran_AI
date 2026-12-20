def evaluate_occupancy(count, max_capacity=350):
    """Evaluates the occupancy ratio and derives a classification category."""
    density_level = "LOW"
    ratio = count / max_capacity
    if ratio > 0.8:
        density_level = "CRITICAL"
    elif ratio > 0.5:
        density_level = "HIGH"
    elif ratio > 0.2:
        density_level = "MEDIUM"
    return density_level
