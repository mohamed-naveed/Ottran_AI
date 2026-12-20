def calculate_safety_score(crowd_count, behavior_alerts, face_matches):
    """Calculates a numerical index from 0 to 100 representing crowd safety levels."""
    score = 100
    
    # Penalize based on crowd size
    if crowd_count > 500:
        score -= 30
    elif crowd_count > 200:
        score -= 10
        
    # Penalize based on behavior alerts
    for alert in behavior_alerts:
        if alert.get("severity") == "HIGH":
            score -= 20
        elif alert.get("severity") == "MEDIUM":
            score -= 10
            
    # Critical penalty for matching a missing person
    if len(face_matches) > 0:
        score -= 50
        
    return max(0, min(100, score))
