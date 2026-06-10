"""
__init__.py for app package
"""

from fastapi import FastAPI

def create_app() -> FastAPI:
    """Application factory for creating FastAPI app instance"""
    from .main import app
    return app

__all__ = ['create_app']
