import cv2
import sys
import os
import time

# Add backend directory to sys.path and change working directory so relative paths are correct
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend")
os.chdir(backend_dir)
sys.path.append(backend_dir)

from ai_services.pipelines.realtime_pipeline import RealtimePipeline

def main():
    # Allow passing camera source via CLI, default is webcam 0
    src = 0
    if len(sys.argv) > 1:
        try:
            src = int(sys.argv[1])
        except ValueError:
            src = sys.argv[1]

    print(f"Initializing camera source: {src}...")
    cap = cv2.VideoCapture(src)
    if not cap.isOpened():
        print(f"ERROR: Could not open camera source {src}.")
        return

    print("Initializing Realtime AI Pipeline...")
    pipeline = RealtimePipeline()

    print("Pipeline initialized. Starting video stream window. Press 'q' to exit.")

    frame_count = 0
    prev_time = time.time()

    while True:
        ret, frame = cap.read()
        if not ret or frame is None:
            print("Failed to grab frame. Exiting stream.")
            break

        frame_count += 1
        
        # Process the frame through the production pipeline (YOLO -> ByteTrack -> Behavior -> Crowd -> Face)
        frame = pipeline.process_frame(frame, camera_id=None, frame_count=frame_count)

        # Calculate FPS
        curr_time = time.time()
        fps = 1.0 / (curr_time - prev_time)
        prev_time = curr_time

        # Draw FPS overlay
        cv2.putText(frame, f"FPS: {fps:.1f}", (20, 130), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

        cv2.imshow("Ottran AI - Local Camera Test Feed", frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
    print("Camera feed window closed.")

if __name__ == "__main__":
    main()
