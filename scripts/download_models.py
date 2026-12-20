import os
import shutil
import urllib.request

def main():
    workspace_dir = "/Users/javid/Desktop/Projects/Ottran_AI"
    models_dir = os.path.join(workspace_dir, "models")
    os.makedirs(models_dir, exist_ok=True)

    # 1. Handle YOLOv8 model
    yolov8_target = os.path.join(models_dir, "yolov8s.pt")
    yolo26s_target = os.path.join(models_dir, "yolo26s.pt")
    yolov8_temp = os.path.join(workspace_dir, "backend", "yolov8s.pt")

    print("Checking YOLOv8 model status...")
    if os.path.exists(yolov8_temp):
        print(f"Found downloaded YOLO model at {yolov8_temp}. Moving to models folder...")
        shutil.move(yolov8_temp, yolov8_target)
    elif not os.path.exists(yolov8_target) or os.path.getsize(yolov8_target) == 0:
        url = "https://github.com/ultralytics/assets/releases/download/v8.2.0/yolov8s.pt"
        print(f"Downloading YOLOv8s from {url}...")
        urllib.request.urlretrieve(url, yolov8_target)
        print("Download completed successfully.")
    else:
        print("YOLOv8s model is already in place.")

    # Copy/overwrite yolo26s.pt with yolov8s.pt to make it functional
    if os.path.exists(yolov8_target):
        shutil.copy2(yolov8_target, yolo26s_target)
        print("Copied YOLOv8s to yolo26s.pt placeholder.")

    insightface_src = os.path.expanduser("~/.insightface/models/buffalo_l")
    insightface_dest_dir = os.path.join(models_dir, "buffalo_l")

    print("\nChecking InsightFace models status...")
    if os.path.exists(insightface_src):
        print(f"Found InsightFace models in {insightface_src}. Copying to {insightface_dest_dir}...")
        os.makedirs(insightface_dest_dir, exist_ok=True)
        for item in os.listdir(insightface_src):
            s_file = os.path.join(insightface_src, item)
            d_file = os.path.join(insightface_dest_dir, item)
            if os.path.isfile(s_file):
                shutil.copy2(s_file, d_file)
                print(f"Copied {item}")
        print("InsightFace models copying completed.")
    else:
        print("InsightFace models not found in ~/.insightface. Please run face recognition once to auto-download, or download them manually.")

if __name__ == "__main__":
    main()
