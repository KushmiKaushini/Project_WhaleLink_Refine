#!/usr/bin/env python3
"""
Project WhaleLink — Backend Entry Point
Run: python -m backend
"""
import uvicorn
from backend.api.core.config import get_settings

settings = get_settings()

if __name__ == "__main__":
    uvicorn.run(
        "backend.api.main:app",
        host    = settings.HOST,
        port    = settings.PORT,
        reload  = settings.RELOAD,
        log_level = settings.LOG_LEVEL,
    )
