"""
Main entry point for AI Service
"""
import sys
import os
from dotenv import load_dotenv

# Load env before importing app to ensure GROQ_API_KEY is available
load_dotenv()

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from src.app import app
from config import get_config

if __name__ == '__main__':
    config = get_config()
    
    print(f"Starting AI Recommendation Service...")
    print(f"Environment: {config.FLASK_ENV}")
    print(f"Host: {config.API_HOST}")
    print(f"Port: {config.API_PORT}")
    print(f"Model Version: {config.MODEL_VERSION}")
    print(f"MongoDB: {config.MONGODB_URI}")
    
    print("Registered Routes:")
    for rule in app.url_map.iter_rules():
        print(f"{rule.endpoint}: {rule}")

    app.run(
        host=config.API_HOST,
        port=config.API_PORT,
        debug=config.FLASK_DEBUG
    )
