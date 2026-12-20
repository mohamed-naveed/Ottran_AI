def evaluate_risk_level(safety_index):
    """Maps safety scores (0-100) to corresponding risk category classifications."""
    if safety_index > 80:
        return "LOW"
    elif safety_index > 50:
        return "MEDIUM"
    elif safety_index > 20:
        return "HIGH"
    else:
        return "CRITICAL"
