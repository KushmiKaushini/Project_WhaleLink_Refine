"""
WhaleLink ML Engine — YOLOv8 & SAHI Sliced Inference Module
"""

from .detector import WhaleDetector
from .sahi_tiler import SahiTiler

__all__ = ["WhaleDetector", "SahiTiler"]
