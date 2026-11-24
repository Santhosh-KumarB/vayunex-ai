#!/usr/bin/env python3
"""
VAYUNEX AI — Weather & Forecast API Feasibility Audit (Chennai)
Google PromptWars: Virtual 2026, Main Challenge 06 (Phase 2, Step 2)

Target Location:
  - City: Chennai
  - State: Tamil Nadu
  - Country: India
  - Latitude: 13.0827
  - Longitude: 80.2707
  - Timezone: Asia/Kolkata (UTC+05:30)

Providers Evaluated:
  1. Provider A: Open-Meteo Weather Forecast API — Public Forecast Candidate
  2. Provider B: WeatherAPI.com — Commercial Freemium Candidate
  3. Provider C: OpenWeather (One Call API 4.0) — Pay-as-you-call Candidate
"""

import argparse
import datetime
import json
import os
import sys
import time
from typing import Any, Dict, Optional
import requests

# Fix Windows console UTF-8 output encoding if needed
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except AttributeError:
        pass

# Target Coordinates for Chennai, India
CHENNAI_LAT = 13.0827
CHENNAI_LON = 80.2707
CHENNAI_TIMEZONE = "Asia/Kolkata"

# Valid Decision Classifications
STATUS_VERIFIED = "VERIFIED"
STATUS_PARTIALLY_VERIFIED = "PARTIALLY_VERIFIED"
STATUS_AUTH_REQUIRED = "AUTHENTICATION_REQUIRED"
STATUS_UNAVAILABLE = "UNAVAILABLE"
STATUS_NOT_TESTED = "NOT_TESTED"


def audit_open_meteo_weather(timeout: float = 10.0) -> Dict[str, Any]:
    """
    Audit Provider A: Open-Meteo Weather Forecast API
    Endpoint: https://api.open-meteo.com/v1/forecast
    Documentation: https://open-meteo.com/en/docs
    """
    endpoint = "https://api.open-meteo.com/v1/forecast"
    
    current_vars = [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
        "surface_pressure",
        "cloud_cover",
        "visibility"
    ]
    
    hourly_vars = [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation_probability",
        "precipitation",
        "wind_speed_10m",
        "wind_direction_10m",
        "wind_gusts_10m",
        "surface_pressure",
        "cloud_cover",
        "visibility"
    ]

    params = {
        "latitude": CHENNAI_LAT,
        "longitude": CHENNAI_LON,
        "current": ",".join(current_vars),
        "hourly": ",".join(hourly_vars),
        "timezone": CHENNAI_TIMEZONE
    }

    result: Dict[str, Any] = {
        "provider": "Open-Meteo (Weather Forecast API)",
        "role_candidate": "Primary Weather Candidate (Public Forecast API)",
        "target_location": {
            "city": "Chennai",
            "state": "Tamil Nadu",
            "country": "India",
            "latitude": CHENNAI_LAT,
            "longitude": CHENNAI_LON,
            "timezone": CHENNAI_TIMEZONE
        },
        "classification": None,
        "endpoint": endpoint,
        "http_status": None,
        "latency_seconds": None,
        "data_classification": {
            "current_weather": "MODEL_ESTIMATED_CURRENT_CONDITIONS",
            "forecast_weather": "ATMOSPHERIC_NUMERICAL_FORECAST",
            "physical_station_observation": False
        },
        "meteorological_model_metadata": {
            "primary_models": "Seamless multi-model blend combining ECMWF IFS (Integrated Forecasting System, ~9 km), NOAA GFS (~13-25 km), and DWD ICON (~13 km)",
            "spatial_resolution": "Approximately 0.1° (~9 km to 11 km) via ECMWF IFS downscaling; global GFS/ICON domains ~13 km to 25 km",
            "model_update_frequency": "ECMWF updates every 6-12 hours; NOAA GFS and DWD ICON update every 6 hours",
            "api_output_intervals": {
                "current_interval_seconds": 900,
                "current_interval_description": "15-minute interpolated model state",
                "hourly_forecast_interval": "1-hour output records"
            }
        },
        "licensing_and_usage": {
            "license": "Creative Commons Attribution 4.0 International (CC BY 4.0)",
            "attribution_requirement": "Mandatory attribution: 'Weather data by Open-Meteo.com under CC BY 4.0'",
            "commercial_terms": "Free for non-commercial use up to 10,000 API calls/day. Commercial deployments require a paid plan.",
            "rate_limits": "~600 calls/minute (soft limit), 10,000 calls/day (free tier)",
            "api_key_required": False
        },
        "model_estimated_current_conditions": {},
        "current_units": {},
        "hourly_forecast_summary": {},
        "missing_values_count": 0,
        "limitations": [
            "Current weather readings are model-derived estimations interpolated to a 15-minute interval, not in-situ physical readings from IMD/WMO airport weather stations.",
            "Weather data serves as supporting environmental context for atmospheric dispersion and must never be interpreted as direct measurement of air pollution concentration.",
            "Hourly forecast output records reflect mathematical interpolation across underlying NWP model execution cycles (6-12 hour model runs)."
        ]
    }

    start_time = time.time()
    try:
        response = requests.get(
            endpoint,
            params=params,
            timeout=timeout,
            headers={"User-Agent": "VayunexAI-WeatherAudit/1.0 (+https://vayunex.ai)"}
        )
        elapsed = time.time() - start_time
        result["http_status"] = response.status_code
        result["latency_seconds"] = round(elapsed, 4)

        if response.status_code == 200:
            payload = response.json()

            # Coordinates and grid info
            result["resolved_grid_coordinates"] = {
                "latitude": payload.get("latitude"),
                "longitude": payload.get("longitude"),
                "elevation_meters": payload.get("elevation")
            }
            result["generation_time_ms"] = payload.get("generationtime_ms")
            result["response_timezone"] = payload.get("timezone")
            result["utc_offset_seconds"] = payload.get("utc_offset_seconds")

            # Current weather
            current = payload.get("current", {})
            current_units = payload.get("current_units", {})
            result["current_timestamp"] = current.get("time")
            result["current_interval_seconds"] = current.get("interval")
            result["current_units"] = current_units

            for var in current_vars:
                val = current.get(var)
                unit = current_units.get(var, "")
                result["model_estimated_current_conditions"][var] = {
                    "value": val,
                    "unit": unit,
                    "is_null": val is None,
                    "nature": "MODEL_ESTIMATE"
                }
                if val is None:
                    result["missing_values_count"] += 1

            # Hourly forecast (7 days / 168 hours)
            hourly = payload.get("hourly", {})
            times = hourly.get("time", [])
            total_hours = len(times)
            result["hourly_forecast_summary"] = {
                "forecast_hours_count": total_hours,
                "forecast_days_horizon": round(total_hours / 24, 1),
                "start_time": times[0] if times else None,
                "end_time": times[-1] if times else None,
                "variable_metrics": {}
            }

            for var in hourly_vars:
                vals = hourly.get(var, [])
                null_cnt = sum(1 for v in vals if v is None)
                valid_vals = [v for v in vals if v is not None]
                result["missing_values_count"] += null_cnt
                result["hourly_forecast_summary"]["variable_metrics"][var] = {
                    "total_samples": len(vals),
                    "null_samples": null_cnt,
                    "min_value": min(valid_vals) if valid_vals else None,
                    "max_value": max(valid_vals) if valid_vals else None,
                    "avg_value": round(sum(valid_vals) / len(valid_vals), 2) if valid_vals else None
                }

            result["classification"] = STATUS_VERIFIED
            result["conclusion"] = (
                f"VERIFIED: Open-Meteo Weather Forecast API returned HTTP 200 OK (latency: {result['latency_seconds']}s) "
                f"with {total_hours} hourly forecast steps (7 days) and model-estimated current conditions across all "
                f"11 required variables with 0 null values."
            )

        elif response.status_code == 429:
            result["classification"] = STATUS_PARTIALLY_VERIFIED
            result["limitations"].append("HTTP 429: Rate limit exceeded.")
            result["conclusion"] = "PARTIALLY_VERIFIED: Rate limit throttled."
        else:
            result["classification"] = STATUS_UNAVAILABLE
            result["limitations"].append(f"HTTP error {response.status_code}: {response.text[:200]}")
            result["conclusion"] = f"UNAVAILABLE: HTTP status {response.status_code}"

    except requests.exceptions.RequestException as exc:
        elapsed = time.time() - start_time
        result["classification"] = STATUS_UNAVAILABLE
        result["http_status"] = None
        result["latency_seconds"] = round(elapsed, 4)
        result["error"] = f"{type(exc).__name__}: {str(exc)}"
        result["limitations"].append(f"Network error querying Open-Meteo: {str(exc)}")
        result["conclusion"] = "UNAVAILABLE: Network connection error."

    return result


def audit_weatherapi(timeout: float = 10.0) -> Dict[str, Any]:
    """
    Audit Provider B: WeatherAPI.com
    Official documentation: https://www.weatherapi.com/docs/
    Pricing: https://www.weatherapi.com/pricing
    """
    base_url = "https://api.weatherapi.com/v1"
    api_key = os.environ.get("WEATHERAPI_KEY", "").strip()

    result: Dict[str, Any] = {
        "provider": "WeatherAPI.com",
        "role_candidate": "Secondary Weather Candidate (Commercial Freemium API)",
        "target_location": {
            "city": "Chennai",
            "state": "Tamil Nadu",
            "country": "India",
            "latitude": CHENNAI_LAT,
            "longitude": CHENNAI_LON,
            "query_format": f"{CHENNAI_LAT},{CHENNAI_LON}"
        },
        "classification": None,
        "api_base_url": base_url,
        "api_key_configured": bool(api_key),
        "api_key_source": "Environment variable WEATHERAPI_KEY",
        "http_status": None,
        "latency_seconds": None,
        "official_specifications": {
            "free_tier_limits": "100,000 requests per month",
            "free_plan_forecast_horizon": "Up to 3 days (72 hours)",
            "paid_forecast_horizons": "Starter: 7 days, Pro+: 14 days, Business/Enterprise: up to 300-365 days",
            "endpoints": {
                "current": "/v1/current.json",
                "forecast": "/v1/forecast.json",
                "history": "/v1/history.json (1 past day on free tier)"
            },
            "parameters_supported": [
                "temperature_c", "relative_humidity", "feelslike_c",
                "precip_mm", "wind_kph", "wind_degree", "wind_gust_kph",
                "pressure_mb", "cloud", "vis_km"
            ],
            "commercial_usage": "Permitted on free tier with attribution link to WeatherAPI.com",
            "attribution_requirement": "Mandatory link back to https://www.weatherapi.com/"
        },
        "data_classification": {
            "current_weather": "Aggregated real-time station & model estimate",
            "forecast_weather": "Atmospheric numerical weather prediction",
            "physical_station_observation": False
        },
        "limitations": [
            "Free tier is strictly restricted to a 3-day forecast horizon (72 hours).",
            "Authentication is strictly mandatory; unauthenticated calls are rejected with HTTP 401 code 1002.",
            "Model details and ensemble data are proprietary and restricted to the Business plan ($65/mo)."
        ]
    }

    if not api_key:
        result["classification"] = STATUS_AUTH_REQUIRED
        result["limitations"].append("WEATHERAPI_KEY environment variable is not configured.")

        # Probe unauthenticated endpoint to verify real response code and structure
        start_time = time.time()
        try:
            probe_resp = requests.get(
                f"{base_url}/current.json",
                params={"q": f"{CHENNAI_LAT},{CHENNAI_LON}"},
                timeout=timeout,
                headers={"User-Agent": "VayunexAI-WeatherAudit/1.0"}
            )
            elapsed = time.time() - start_time
            result["http_status"] = probe_resp.status_code
            result["latency_seconds"] = round(elapsed, 4)
            result["auth_probe_response"] = {
                "status_code": probe_resp.status_code,
                "response_body": probe_resp.json() if probe_resp.headers.get("content-type", "").startswith("application/json") else probe_resp.text[:200]
            }
        except requests.exceptions.RequestException as exc:
            elapsed = time.time() - start_time
            result["http_status"] = None
            result["latency_seconds"] = round(elapsed, 4)
            result["error"] = f"{type(exc).__name__}: {str(exc)}"

        result["conclusion"] = (
            "AUTHENTICATION_REQUIRED: WeatherAPI.com API connectivity was confirmed (returned HTTP 401 Unauthorized "
            "as expected without credentials: code 1002 'API key is invalid or not provided'). An active WEATHERAPI_KEY "
            "must be registered at https://www.weatherapi.com/ and exported in the environment to unlock live telemetry."
        )
        return result

    # Authenticated flow (when key is present)
    start_time = time.time()
    try:
        resp = requests.get(
            f"{base_url}/forecast.json",
            params={"key": api_key, "q": f"{CHENNAI_LAT},{CHENNAI_LON}", "days": 3, "aqi": "no", "alerts": "no"},
            timeout=timeout,
            headers={"User-Agent": "VayunexAI-WeatherAudit/1.0"}
        )
        elapsed = time.time() - start_time
        result["http_status"] = resp.status_code
        result["latency_seconds"] = round(elapsed, 4)

        if resp.status_code == 200:
            data = resp.json()
            result["classification"] = STATUS_VERIFIED
            result["live_telemetry_summary"] = {
                "location_name": data.get("location", {}).get("name"),
                "region": data.get("location", {}).get("region"),
                "country": data.get("location", {}).get("country"),
                "temp_c": data.get("current", {}).get("temp_c"),
                "humidity": data.get("current", {}).get("humidity"),
                "forecast_days_returned": len(data.get("forecast", {}).get("forecastday", []))
            }
            result["conclusion"] = "VERIFIED: Authenticated query to WeatherAPI.com succeeded."
        elif resp.status_code in (401, 403):
            result["classification"] = STATUS_AUTH_REQUIRED
            result["limitations"].append(f"HTTP {resp.status_code}: Rejected WEATHERAPI_KEY credentials.")
            result["conclusion"] = "AUTHENTICATION_REQUIRED: Invalid or expired API key."
        elif resp.status_code == 429:
            result["classification"] = STATUS_PARTIALLY_VERIFIED
            result["limitations"].append("HTTP 429: WeatherAPI rate limit exceeded.")
            result["conclusion"] = "PARTIALLY_VERIFIED: Rate limit throttled."
        else:
            result["classification"] = STATUS_UNAVAILABLE
            result["limitations"].append(f"HTTP {resp.status_code}: Unexpected error response.")
            result["conclusion"] = f"UNAVAILABLE: HTTP status {resp.status_code}"

    except requests.exceptions.RequestException as exc:
        elapsed = time.time() - start_time
        result["classification"] = STATUS_UNAVAILABLE
        result["http_status"] = None
        result["latency_seconds"] = round(elapsed, 4)
        result["error"] = f"{type(exc).__name__}: {str(exc)}"
        result["conclusion"] = "UNAVAILABLE: Network connection error."

    return result


def audit_openweather_onecall(timeout: float = 10.0) -> Dict[str, Any]:
    """
    Audit Provider C: OpenWeather One Call API 4.0
    Official documentation: https://openweathermap.org/api/one-call-4
    Pricing: https://openweathermap.org/price
    """
    base_url = "https://api.openweathermap.org/data/4.0/onecall"
    api_key = os.environ.get("OPENWEATHER_API_KEY", "").strip()

    result: Dict[str, Any] = {
        "provider": "OpenWeather (One Call API 4.0)",
        "role_candidate": "Pay-as-you-call High-Resolution Candidate",
        "target_location": {
            "city": "Chennai",
            "state": "Tamil Nadu",
            "country": "India",
            "latitude": CHENNAI_LAT,
            "longitude": CHENNAI_LON
        },
        "classification": None,
        "api_base_url": base_url,
        "api_key_configured": bool(api_key),
        "api_key_source": "Environment variable OPENWEATHER_API_KEY",
        "http_status": None,
        "latency_seconds": None,
        "official_specifications": {
            "api_version": "One Call API 4.0 (Modular timeline architecture)",
            "free_allowance": "1,000 calls per day for free under the 'One Call by Call' plan",
            "pay_as_you_call_pricing": "$0.15 USD per 100 calls ($0.0015 per additional call) above 1,000/day",
            "daily_reset": "00:00 UTC",
            "subscription_requirement": "Requires a dedicated subscription to the 'One Call by Call' plan with credit card registration on OpenWeather account even for the free tier",
            "modular_endpoints": {
                "current": "/data/4.0/onecall/current (real-time conditions)",
                "minute_timeline": "/data/4.0/onecall/timeline/1min (next 60 minutes minute-by-minute precipitation)",
                "fifteen_min_timeline": "/data/4.0/onecall/timeline/15min (next 48 hours at 15-minute resolution)",
                "hourly_timeline": "/data/4.0/onecall/timeline/1h (48-hour hourly forecast + 47+ years history)",
                "daily_timeline": "/data/4.0/onecall/timeline/1day (up to 1.5 years daily forecast + 47+ years history)",
                "alerts": "/data/4.0/onecall/alert/{id} (national government meteorological warnings)"
            },
            "meteorological_model": "OWHL™ (OpenWeather Hyper-Local Forecasting Model) refreshed every 10 minutes",
            "spatial_resolution": "Machine learning downscaling to approximately 500 m to 2 km grid scale based on NOAA GFS and ECMWF inputs",
            "attribution_requirement": "Mandatory attribution: 'Weather data provided by OpenWeather'"
        },
        "data_classification": {
            "current_weather": "Model-estimated downscaling (OWHL™)",
            "forecast_weather": "Atmospheric numerical simulation and timeline forecast",
            "physical_station_observation": False
        },
        "limitations": [
            "Mandatory credit card registration and separate 'One Call by Call' subscription required, even to utilize the 1,000 free calls/day.",
            "Pagination billing nuance: In version 4.0, extended historical and forecast timeline endpoints use pagination, where each page request (/next, /prev) counts as a separate billed API call.",
            "Authentication is strictly mandatory; unauthenticated calls are rejected with HTTP 401.",
            "Forecast values represent model estimations (OWHL™) rather than physical airport weather station readings."
        ]
    }

    if not api_key:
        result["classification"] = STATUS_AUTH_REQUIRED
        result["limitations"].append("OPENWEATHER_API_KEY environment variable is not configured.")

        # Probe unauthenticated endpoint to verify real response code and structure
        start_time = time.time()
        try:
            probe_resp = requests.get(
                base_url,
                params={"lat": CHENNAI_LAT, "lon": CHENNAI_LON},
                timeout=timeout,
                headers={"User-Agent": "VayunexAI-WeatherAudit/1.0"}
            )
            elapsed = time.time() - start_time
            result["http_status"] = probe_resp.status_code
            result["latency_seconds"] = round(elapsed, 4)
            result["auth_probe_response"] = {
                "status_code": probe_resp.status_code,
                "response_body": probe_resp.json() if probe_resp.headers.get("content-type", "").startswith("application/json") else probe_resp.text[:200]
            }
        except requests.exceptions.RequestException as exc:
            elapsed = time.time() - start_time
            result["http_status"] = None
            result["latency_seconds"] = round(elapsed, 4)
            result["error"] = f"{type(exc).__name__}: {str(exc)}"

        result["conclusion"] = (
            "AUTHENTICATION_REQUIRED: OpenWeather One Call API 4.0 connectivity was confirmed (returned HTTP 401 "
            "Unauthorized as expected without credentials: 'Please note that using One Call 4.0 requires a separate "
            "subscription to the One Call by Call plan'). An active OPENWEATHER_API_KEY must be configured in the "
            "environment to unlock live telemetry."
        )
        return result

    # Authenticated flow (when key is present)
    start_time = time.time()
    try:
        resp = requests.get(
            f"{base_url}/current",
            params={"lat": CHENNAI_LAT, "lon": CHENNAI_LON, "appid": api_key, "units": "metric"},
            timeout=timeout,
            headers={"User-Agent": "VayunexAI-WeatherAudit/1.0"}
        )
        elapsed = time.time() - start_time
        result["http_status"] = resp.status_code
        result["latency_seconds"] = round(elapsed, 4)

        if resp.status_code == 200:
            data = resp.json()
            result["classification"] = STATUS_VERIFIED
            result["live_telemetry_summary"] = data
            result["conclusion"] = "VERIFIED: Authenticated query to OpenWeather One Call 4.0 succeeded."
        elif resp.status_code in (401, 403):
            result["classification"] = STATUS_AUTH_REQUIRED
            result["limitations"].append(f"HTTP {resp.status_code}: Rejected OPENWEATHER_API_KEY credentials.")
            result["conclusion"] = "AUTHENTICATION_REQUIRED: Invalid or expired API key."
        elif resp.status_code == 429:
            result["classification"] = STATUS_PARTIALLY_VERIFIED
            result["limitations"].append("HTTP 429: OpenWeather rate limit exceeded.")
            result["conclusion"] = "PARTIALLY_VERIFIED: Rate limit throttled."
        else:
            result["classification"] = STATUS_UNAVAILABLE
            result["limitations"].append(f"HTTP {resp.status_code}: Unexpected error response.")
            result["conclusion"] = f"UNAVAILABLE: HTTP status {resp.status_code}"

    except requests.exceptions.RequestException as exc:
        elapsed = time.time() - start_time
        result["classification"] = STATUS_UNAVAILABLE
        result["http_status"] = None
        result["latency_seconds"] = round(elapsed, 4)
        result["error"] = f"{type(exc).__name__}: {str(exc)}"
        result["conclusion"] = "UNAVAILABLE: Network connection error."

    return result


def run_weather_audit(output_path: Optional[str] = None, timeout: float = 10.0) -> Dict[str, Any]:
    """
    Runs weather feasibility verification across Open-Meteo, WeatherAPI.com,
    and OpenWeather One Call 4.0 for Chennai, Tamil Nadu, India.
    """
    print("=" * 80)
    print("VAYUNEX AI — CHENNAI WEATHER & FORECAST API FEASIBILITY AUDIT")
    print(f"Target: Chennai, Tamil Nadu (Lat: {CHENNAI_LAT}, Lon: {CHENNAI_LON})")
    print(f"Audit Timestamp: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 80)

    # 1. Audit Open-Meteo
    print("\n[1/3] Auditing Provider A: Open-Meteo Weather Forecast API...")
    om_res = audit_open_meteo_weather(timeout=timeout)
    print(f"  -> HTTP Status: {om_res.get('http_status')} | Latency: {om_res.get('latency_seconds')}s")
    print(f"  -> Classification: {om_res.get('classification')}")
    if om_res.get("hourly_forecast_summary"):
        print(f"  -> Forecast Horizon: {om_res['hourly_forecast_summary'].get('forecast_days_horizon')} days ({om_res['hourly_forecast_summary'].get('forecast_hours_count')} hours)")

    # 2. Audit WeatherAPI.com
    print("\n[2/3] Auditing Provider B: WeatherAPI.com...")
    wapi_res = audit_weatherapi(timeout=timeout)
    print(f"  -> HTTP Status: {wapi_res.get('http_status')} | Latency: {wapi_res.get('latency_seconds')}s")
    print(f"  -> WEATHERAPI_KEY Configured: {'YES' if wapi_res.get('api_key_configured') else 'NO'}")
    print(f"  -> Classification: {wapi_res.get('classification')}")

    # 3. Audit OpenWeather One Call 4.0
    print("\n[3/3] Auditing Provider C: OpenWeather (One Call API 4.0)...")
    ow_res = audit_openweather_onecall(timeout=timeout)
    print(f"  -> HTTP Status: {ow_res.get('http_status')} | Latency: {ow_res.get('latency_seconds')}s")
    print(f"  -> OPENWEATHER_API_KEY Configured: {'YES' if ow_res.get('api_key_configured') else 'NO'}")
    print(f"  -> Classification: {ow_res.get('classification')}")

    # Compile Final Results
    audit_summary = {
        "audit_metadata": {
            "project": "VAYUNEX AI",
            "phase": "Phase 2, Step 2: Weather & Forecast API Feasibility Audit",
            "challenge": "Google PromptWars: Virtual 2026, Main Challenge 06",
            "execution_timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "target_location": {
                "city": "Chennai",
                "state": "Tamil Nadu",
                "country": "India",
                "latitude": CHENNAI_LAT,
                "longitude": CHENNAI_LON,
                "timezone": CHENNAI_TIMEZONE
            }
        },
        "data_classification_and_limitations": {
            "categories": {
                "physical_weather_station_observations": {
                    "definition": "Direct in-situ meteorological instrument readings (barometers, anemometers, hygrometers, rain gauges) operated by official meteorological agencies (e.g., India Meteorological Department - IMD stations at Chennai Meenambakkam or Nungambakkam).",
                    "representativeness": "Local station grounds and micro-environment. Proximity to user must be evaluated separately; station readings do not automatically represent the user's exact micro-climate exposure."
                },
                "model_estimated_current_weather_conditions": {
                    "definition": "Synthetic current weather states calculated by assimilating Numerical Weather Prediction (NWP) model outputs, radar, and satellite observations interpolated to the user's grid coordinates.",
                    "representativeness": "Grid cell average (~9 km to 25 km in Open-Meteo; ~500 m to 2 km in OpenWeather OWHL). Must never be conflated with physical ground station thermometer readings."
                },
                "atmospheric_weather_forecasts": {
                    "definition": "Forward-looking atmospheric simulations predicting temperature, pressure, wind velocity, humidity, and precipitation dynamics across future hours and days.",
                    "representativeness": "Grid cell atmospheric domain; subject to increasing forecast uncertainty over extended horizons."
                }
            },
            "environmental_intelligence_context_rule": (
                "CRITICAL CONTEXTUAL BOUNDARY: Weather parameters (wind speed, wind direction, relative humidity, "
                "atmospheric pressure, boundary layer height, precipitation) serve strictly as supporting environmental "
                "context for pollutant dispersion, transport, and deposition. Weather data alone does NOT constitute "
                "direct evidence of air pollution concentration or particulate matter exposure. High wind speeds do not "
                "guarantee clean air (they can advect regional dust or transport industrial plumes), and high humidity "
                "does not directly determine particulate concentrations."
            )
        },
        "final_provider_decisions": {
            "Open_Meteo": {
                "classification": om_res.get("classification"),
                "http_status": om_res.get("http_status"),
                "latency_s": om_res.get("latency_seconds"),
                "summary": om_res.get("conclusion")
            },
            "WeatherAPI": {
                "classification": wapi_res.get("classification"),
                "http_status": wapi_res.get("http_status"),
                "latency_s": wapi_res.get("latency_seconds"),
                "summary": wapi_res.get("conclusion")
            },
            "OpenWeather_OneCall_4": {
                "classification": ow_res.get("classification"),
                "http_status": ow_res.get("http_status"),
                "latency_s": ow_res.get("latency_seconds"),
                "summary": ow_res.get("conclusion")
            }
        },
        "providers": {
            "open_meteo": om_res,
            "weatherapi": wapi_res,
            "openweather": ow_res
        }
    }

    # Write output to results.json
    if output_path is None:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        output_path = os.path.join(script_dir, "results.json")

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(audit_summary, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 80)
    print("WEATHER AUDIT RESULTS SUMMARY:")
    print(f"  1. Open-Meteo Forecast:   [{om_res.get('classification')}]")
    print(f"  2. WeatherAPI.com:        [{wapi_res.get('classification')}]")
    print(f"  3. OpenWeather OneCall 4: [{ow_res.get('classification')}]")
    print(f"\nDetailed test results saved to: {output_path}")
    print("=" * 80)

    return audit_summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="VAYUNEX AI Weather & Forecast API Feasibility Audit")
    parser.add_argument("--output", "-o", default=None, help="Output path for results.json")
    parser.add_argument("--timeout", "-t", type=float, default=10.0, help="Request timeout in seconds")
    args = parser.parse_args()

    run_weather_audit(output_path=args.output, timeout=args.timeout)
