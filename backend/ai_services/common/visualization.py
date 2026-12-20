import cv2

def draw_detections(frame, tracked_objects, running_alerts=None):
    """Draw bounding boxes and tracking IDs on the frame."""
    if running_alerts is None:
        running_alerts = []
        
    for obj in tracked_objects:
        x1, y1, x2, y2 = obj["bbox"]
        tid = obj["track_id"]
        is_running = any(a.get("track_id") == tid for a in running_alerts)
        color = (0, 0, 255) if is_running else (0, 255, 0)
        label = f"ID: {tid}" + (" (RUNNING)" if is_running else "")
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
        cv2.putText(frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
    return frame

def draw_missing_person(frame, matched_faces):
    """Draw magenta box and name for matching missing persons."""
    for bbox, name, sim in matched_faces:
        x1, y1, x2, y2 = bbox
        cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 255), 2)
        cv2.putText(frame, f"MISSING: {name} ({sim:.2f})", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 255), 2)
    return frame

def draw_hud_overlay(frame, count, fps=None, risk_level=None):
    """Draw dashboard statistics overlay in corner of frame."""
    cv2.putText(frame, f"Crowd Count: {count}", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
    if fps is not None:
        cv2.putText(frame, f"FPS: {fps:.1f}", (20, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
    if risk_level is not None:
        cv2.putText(frame, f"Risk Level: {risk_level}", (20, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
    return frame
