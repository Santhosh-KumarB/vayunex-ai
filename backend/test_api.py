"""Direct async programmatic validation of FastAPI endpoints via httpx ASGITransport."""

import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

import httpx
from app.main import app

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Test GET /
        res_root = await client.get("/")
        print("GET / -> Status:", res_root.status_code)
        print("Response:", res_root.json())
        assert res_root.status_code == 200, f"Expected 200, got {res_root.status_code}"
        
        # 2. Test GET /api/v1/healthz
        res_health = await client.get("/api/v1/healthz")
        print("GET /api/v1/healthz -> Status:", res_health.status_code)
        print("Response:", res_health.json())
        assert res_health.status_code == 200, f"Expected 200, got {res_health.status_code}"
        health_data = res_health.json()
        assert health_data["status"] == "healthy"
        assert health_data["service"] == "vayunex-backend"
        
        # 3. Test direct GET /healthz
        res_direct = await client.get("/healthz")
        print("GET /healthz -> Status:", res_direct.status_code)
        assert res_direct.status_code == 200
        
    print("\n>>> ALL BACKEND HEALTH CHECKS PASSED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    asyncio.run(main())
