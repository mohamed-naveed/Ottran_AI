from ai_services.risk.safety_index import calculate_safety_score
from ai_services.risk.risk_engine import evaluate_risk_level

class RiskAssessor:
    def __init__(self):
        pass
        
    def calculate_risk(self, crowd_data, behavior_alerts, face_matches):
        """
        Calculates a global safety index and risk level based on all AI outputs.
        """
        crowd_count = crowd_data.get("total_count", 0)
        score = calculate_safety_score(crowd_count, behavior_alerts, face_matches)
        risk_level = evaluate_risk_level(score)
            
        return {
            "safety_index": score,
            "risk_level": risk_level
        }
