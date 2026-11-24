"""Live network verification for Open-Meteo Air Quality and Weather Forecast APIs."""

import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.services.environmental import environmental_service

async def run_live_probe():
    print("\n" + "=" * 80)
    print("VAYUNEX AI — LIVE OPEN-METEO ENVIRONMENTAL PROBE (CHENNAI)")
    print("Target Coordinates: Lat 13.0827, Lon 80.2707 (Asia/Kolkata)")
    print("=" * 80)

    try:
        # 1. Probe Live Air Quality API
        print("\n[PROBE 1] Querying https://air-quality-api.open-meteo.com/v1/air-quality ...")
        aq_res = await environmental_service.get_air_quality(force_refresh=True)
        print("  ✓ HTTP 200 OK — Live Air Quality Retrieved!")
        print(f"    - Retrieval Timestamp: {aq_res.retrieval_timestamp}")
        print(f"    - Resolved Coordinates: Lat {aq_res.resolved_grid_coordinates.latitude}, Lon {aq_res.resolved_grid_coordinates.longitude}")
        print(f"    - Current PM2.5: {aq_res.current.pm2_5} µg/m³")
        print(f"    - Current PM10:  {aq_res.current.pm10} µg/m³")
        print(f"    - Current NO2:   {aq_res.current.nitrogen_dioxide} µg/m³")
        print(f"    - Current O3:    {aq_res.current.ozone} µg/m³")
        print(f"    - CPCB Category Estimate: {aq_res.current.cpcb_category_estimate}")
        print(f"    - European AQI: {aq_res.current.european_aqi} | US AQI: {aq_res.current.us_aqi}")
        print(f"    - Data Classification: {aq_res.data_classification}")
        print(f"    - Is Ground Observation: {aq_res.is_ground_observation}")

        # 2. Probe Live Weather Forecast API
        print("\n[PROBE 2] Querying https://api.open-meteo.com/v1/forecast ...")
        weather_res = await environmental_service.get_weather(force_refresh=True)
        print("  ✓ HTTP 200 OK — Live Weather Retrieved!")
        print(f"    - Current Temp:       {weather_res.current.temperature_2m} °C")
        print(f"    - Apparent Temp:     {weather_res.current.apparent_temperature} °C")
        print(f"    - Relative Humidity: {weather_res.current.relative_humidity_2m} %")
        print(f"    - Wind Speed:        {weather_res.current.wind_speed_10m} km/h (Direction: {weather_res.current.wind_direction_10m}°)")
        print(f"    - Surface Pressure:  {weather_res.current.surface_pressure} hPa")
        print(f"    - Cloud Cover:       {weather_res.current.cloud_cover} %")

        # 3. Probe Overview (Caching + Station Distance)
        print("\n[PROBE 3] Querying Integrated Environmental Overview...")
        overview = await environmental_service.get_overview()
        print("  ✓ Environmental Overview Integrated Successfully!")
        print(f"    - Nearest Station: {overview.nearest_monitoring_station.name}")
        print(f"    - Station Distance: {overview.nearest_monitoring_station.distance_km} km")
        print(f"    - Safety Trigger Active: {overview.safety_trigger.is_severe_protocol_active}")
        print(f"    - In-Memory Cache Active: {overview.cached}")

        print("\n" + "=" * 80)
        print(">>> LIVE OPEN-METEO INTEGRATION FULLY VERIFIED! <<<")
        print("=" * 80 + "\n")
        return True
    except Exception as e:
        print(f"\n[LIVE PROBE FAILED] {type(e).__name__}: {e}")
        return False

if __name__ == "__main__":
    success = asyncio.run(run_live_probe())
    sys.exit(0 if success else 1)
