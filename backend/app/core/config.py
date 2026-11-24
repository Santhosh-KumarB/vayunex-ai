"""VAYUNEX AI — Backend Application Configuration."""

import os
import json
from typing import List
from dotenv import load_dotenv

load_dotenv()

PROJECT_NAME: str = "VAYUNEX AI Backend"
VERSION: str = "1.0.0"
API_V1_STR: str = "/api/v1"
ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()
IS_PRODUCTION: bool = ENVIRONMENT in ["production", "prod"]

# Explicit production frontend origins (Zero localhost in production)
PROD_DEFAULT_CORS: List[str] = [
    "https://vayunex.ai",
    "https://www.vayunex.ai",
    "https://vayunex-ai.vercel.app",
]

# Development origins for local testing
DEV_DEFAULT_CORS: List[str] = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://vayunex.ai",
    "https://www.vayunex.ai",
]

# Read environment overrides if available
raw_cors = os.getenv("CORS_ORIGINS")
if raw_cors:
    try:
        parsed_cors = json.loads(raw_cors)
    except Exception:
        parsed_cors = [origin.strip() for origin in raw_cors.split(",") if origin.strip()]
    
    # Security Rule: In production, strip wildcard '*' and localhost development origins
    if IS_PRODUCTION:
        parsed_cors = [
            o for o in parsed_cors
            if o != "*" and not o.startswith("http://localhost") and not o.startswith("http://127.0.0.1")
        ]
        if not parsed_cors:
            parsed_cors = PROD_DEFAULT_CORS
    CORS_ORIGINS = parsed_cors
else:
    CORS_ORIGINS = PROD_DEFAULT_CORS if IS_PRODUCTION else DEV_DEFAULT_CORS

