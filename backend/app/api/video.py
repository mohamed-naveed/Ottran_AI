from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import cv2
import time
import numpy as np

from app.core.database import get_db
from app.models.camera import Camera

from ai_services.common.video_stream import VideoStream
from ai_services.common.image_utils import encode_jpeg
from ai_services.common.frame_cache import FrameCache
from ai_services.pipelines.realtime_pipeline import RealtimePipeline

router = APIRouter()
frame_cache = FrameCache()

def generate_frames(url_or_id, camera_id=None):
    """Frame generator utilizing the modular RealtimePipeline orchestrator."""
    try:
        src = int(url_or_id)
    except ValueError:
        src = url_or_id
        
    vs = VideoStream(src).start()
    time.sleep(1.0) # Warmup

    pipeline = RealtimePipeline()
    frame_count = 0

    try:
        while True:
            frame = vs.read()
            if frame is not None and camera_id is not None:
                frame_cache.set_frame(camera_id, frame)
            if frame is None:
                # Yield offline image placeholder
                offline_frame = np.zeros((480, 640, 3), dtype=np.uint8)
                cv2.putText(offline_frame, "CAMERA OFFLINE", (170, 200), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 2)
                cv2.putText(offline_frame, f"Source: {url_or_id}", (120, 250), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1)
                cv2.putText(offline_frame, "Please connect a valid camera source", (140, 290), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (180, 180, 180), 1)
                
                encoded = encode_jpeg(offline_frame)
                if encoded:
                    yield (b'--frame\r\n'
                           b'Content-Type: image/jpeg\r\n\r\n' + encoded + b'\r\n')
                time.sleep(1.0)
                continue

            frame_count += 1
            # Delegate to realtime pipeline
            frame = pipeline.process_frame(frame, camera_id=camera_id, frame_count=frame_count)

            encoded = encode_jpeg(frame)
            if not encoded:
                continue
                
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + encoded + b'\r\n')
            time.sleep(1/30.0)
    finally:
        vs.stop()

@router.get("/stream/{camera_id}")
def stream_video(camera_id: int, db: Session = Depends(get_db)):
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    
    return StreamingResponse(
        generate_frames(camera.url, camera_id=camera.id),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )
