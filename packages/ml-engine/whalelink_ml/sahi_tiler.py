from typing import List, Tuple
import numpy as np

class SahiTiler:
    """Utility for slicing large satellite GeoTIFFs into overlapping tiles."""

    def __init__(self, slice_size: int = 640, overlap_ratio: float = 0.20):
        self.slice_size = slice_size
        self.overlap_ratio = overlap_ratio

    def get_slice_windows(self, img_height: int, img_width: int) -> List[Tuple[int, int, int, int]]:
        """Computes sliding window bounding coordinates [y_min, x_min, y_max, x_max]."""
        step = int(self.slice_size * (1.0 - self.overlap_ratio))
        windows = []
        for y in range(0, img_height, step):
            for x in range(0, img_width, step):
                y_max = min(y + self.slice_size, img_height)
                x_max = min(x + self.slice_size, img_width)
                y_min = max(0, y_max - self.slice_size)
                x_min = max(0, x_max - self.slice_size)
                windows.append((y_min, x_min, y_max, x_max))
        return list(set(windows))
