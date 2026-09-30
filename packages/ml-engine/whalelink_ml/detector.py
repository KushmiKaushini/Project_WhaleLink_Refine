from pathlib import Path
from typing import List, Dict, Any, Union
import numpy as np
from ultralytics import YOLO

class WhaleDetector:
    """YOLOv8-based surfacing whale detector wrapper."""

    def __init__(self, weights_path: Union[str, Path] = "runs/detect/exp03_augmented_small/weights/best.pt", conf_thresh: float = 0.50):
        self.weights_path = Path(weights_path)
        self.conf_thresh = conf_thresh
        self.model = None

    def load_model(self):
        if self.model is None and self.weights_path.exists():
            self.model = YOLO(str(self.weights_path))
        return self.model

    def predict(self, image: np.ndarray) -> List[Dict[str, Any]]:
        """Executes inference on a single image slice."""
        model = self.load_model()
        if model is None:
            return []
        results = model.predict(image, conf=self.conf_thresh, verbose=False)
        detections = []
        for r in results:
            for box in r.boxes:
                detections.append({
                    "bbox": box.xyxy[0].tolist(),
                    "confidence": float(box.conf[0]),
                    "class_id": int(box.cls[0]),
                })
        return detections
