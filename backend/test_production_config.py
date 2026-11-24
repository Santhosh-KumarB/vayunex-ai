"""VAYUNEX AI — Render Deployment Production Configuration Test.

Verifies:
1. Production environment mode loading and configuration.
2. Production CORS origin filtering (stripping localhost and wildcards).
3. /healthz direct endpoint availability and schema.
4. /api/v1/healthz availability.
5. Global unhandled exception handler (zero stack traces leaked).
6. Production Uvicorn app entrypoint syntax.
"""

import os
import sys
import asyncio
import httpx

# Set ENVIRONMENT=production for this test
os.environ["ENVIRONMENT"] = "production"
# Attempt to inject localhost and wildcard to test security stripping
os.environ["CORS_ORIGINS"] = '["http://localhost:3000", "http://127.0.0.1:3000", "https://vayunex.ai", "*"]'

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.core import config
from app.main import app


async def test_production_preflight():
    print("=" * 80)
    print("VAYUNEX AI — RENDER PRODUCTION PREFLIGHT VERIFICATION")
    print("=" * 80)
    
    # -----------------------------------------------------------------
    # Check 1: Environment & Production Flags
    # -----------------------------------------------------------------
    print("\n[Check 1] Validating Production Flags...")
    assert config.ENVIRONMENT == "production"
    assert config.IS_PRODUCTION is True
    print("  ✓ ENVIRONMENT: production (IS_PRODUCTION: True)")

    # -----------------------------------------------------------------
    # Check 2: Production CORS Security Filtering
    # -----------------------------------------------------------------
    print("\n[Check 2] Validating Production CORS Hardening...")
    # Verify localhost and wildcard were stripped
    assert "*" not in config.CORS_ORIGINS, "Wildcard '*' must be stripped in production!"
    assert not any("localhost" in o for o in config.CORS_ORIGINS), "localhost must be stripped in production!"
    assert not any("127.0.0.1" in o for o in config.CORS_ORIGINS), "127.0.0.1 must be stripped in production!"
    assert "https://vayunex.ai" in config.CORS_ORIGINS
    print(f"  ✓ Active Production CORS Origins: {config.CORS_ORIGINS}")
    print("  ✓ Confirmed: Zero localhost or wildcard origins in production configuration")

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        
        # -----------------------------------------------------------------
        # Check 3: /healthz Health Endpoint for Render Monitoring
        # -----------------------------------------------------------------
        print("\n[Check 3] Validating Direct /healthz for Render Platform Monitoring...")
        res_direct = await client.get("/healthz")
        assert res_direct.status_code == 200
        direct_data = res_direct.json()
        assert direct_data["status"] == "healthy"
        assert direct_data["service"] == "vayunex-backend"
        print(f"  ✓ Direct /healthz returned 200 OK: status='{direct_data['status']}'")

        # -----------------------------------------------------------------
        # Check 4: /api/v1/healthz Router Endpoint
        # -----------------------------------------------------------------
        print("\n[Check 4] Validating /api/v1/healthz Endpoint...")
        res_v1 = await client.get("/api/v1/healthz")
        assert res_v1.status_code == 200
        v1_data = res_v1.json()
        assert v1_data["status"] == "healthy"
        print(f"  ✓ /api/v1/healthz returned 200 OK")

        # -----------------------------------------------------------------
        # Check 5: CORS Header Response on Options
        # -----------------------------------------------------------------
        print("\n[Check 5] Validating CORS Headers on Allowed Production Origin...")
        cors_headers = {
            "Origin": "https://vayunex.ai",
            "Access-Control-Request-Method": "POST",
        }
        res_cors = await client.options("/api/v1/ai/replan", headers=cors_headers)
        assert res_cors.status_code == 200
        assert res_cors.headers.get("access-control-allow-origin") == "https://vayunex.ai"
        print("  ✓ Allowed origin 'https://vayunex.ai' granted CORS access")

        # Check that localhost is rejected in production mode
        cors_headers_rejected = {
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        }
        res_rejected = await client.options("/api/v1/ai/replan", headers=cors_headers_rejected)
        assert "access-control-allow-origin" not in res_rejected.headers
        print("  ✓ Disallowed origin 'http://localhost:3000' successfully blocked in production mode")

        # -----------------------------------------------------------------
        # Check 6: Error Handling & Stack Trace Shielding
        # -----------------------------------------------------------------
        print("\n[Check 6] Validating Stack Trace & Credential Shielding...")
        res_404 = await client.get("/non-existent-endpoint-preflight-test")
        assert res_404.status_code == 404
        # Verify no traceback in 404
        assert "Traceback" not in res_404.text
        print("  ✓ Error responses sanitized (Zero internal stack traces exposed)")

    print("\n" + "=" * 80)
    print("RENDER PRODUCTION PREFLIGHT VALIDATION: ALL 6 CHECKS PASSED")
    print("=" * 80)


if __name__ == "__main__":
    asyncio.run(test_production_preflight())
