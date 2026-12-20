def map_alert_severity(alert_type):
    """Maps custom alert names to appropriate gravity rankings."""
    severity_map = {
        "Running": "MEDIUM",
        "Sudden Crowd Surge": "HIGH",
        "Suspicious Activity": "HIGH",
        "Missing Person Spotted": "CRITICAL"
    }
    return severity_map.get(alert_type, "LOW")
