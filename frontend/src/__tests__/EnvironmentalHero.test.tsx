import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EnvironmentalHero } from "../components/EnvironmentalHero";
import { EnvironmentalOverview } from "../types";

const noop = () => {};

function makeOverview(overrides: Partial<EnvironmentalOverview> = {}): EnvironmentalOverview {
  return {
    overview_timestamp: "2026-11-25T17:30:00Z",
    city: "Chennai",
    target_coordinates: { latitude: 13.0827, longitude: 80.2707 },
    air_quality: {
      time: "2026-11-25T23:00",
      pm2_5: 42.3,
      pm10: 71.0,
      nitrogen_dioxide: 21.5,
      sulphur_dioxide: 7.1,
      ozone: 38.2,
      european_aqi: 44,
      us_aqi: 112,
      cpcb_category_estimate: "Satisfactory",
    },
    air_quality_data_status: "LIVE",
    air_quality_data_classification: "MODEL_DERIVED_ESTIMATE",
    weather: {
      time: "2026-11-25T23:00",
      temperature_2m: 28.4,
      relative_humidity_2m: 78,
    },
    weather_data_status: "LIVE",
    weather_data_classification: "NUMERICAL_WEATHER_PREDICTION",
    nearest_monitoring_station: null,
    safety_trigger: {
      is_severe_protocol_active: false,
      trigger_type: null,
      reason: null,
      source_type: "MODEL_REANALYSIS_ESTIMATE",
    },
    cached: false,
    cache_ttl_remaining_seconds: null,
    data_status: "LIVE",
    is_stale: false,
    cache_age_seconds: null,
    status_message: null,
    ...overrides,
  };
}

function renderHero(overview: EnvironmentalOverview): string {
  return renderToStaticMarkup(
    React.createElement(EnvironmentalHero, {
      overview,
      onExploreStations: noop,
      onOpenFamilyModal: noop,
      onOpenReplanModal: noop,
    })
  );
}

test("LIVE telemetry displays PM2.5, LIVE badge, band, and nominal protocol", () => {
  const html = renderHero(makeOverview({ data_status: "LIVE", air_quality_data_status: "LIVE" }));
  assert.match(html, />42\.3</);
  assert.match(html, />LIVE</);
  assert.match(html, /Model-Derived Air Quality Band: Satisfactory/);
  assert.match(html, /Nominal Urban Environmental Protocol/);
});

test("CACHED and STALE badges preserve distinct status labels and ages", () => {
  const cachedHtml = renderHero(
    makeOverview({
      data_status: "CACHED",
      air_quality_data_status: "CACHED",
      cached: true,
      cache_age_seconds: 120,
    })
  );
  assert.match(cachedHtml, /CACHED \(2m\)/);
  assert.match(cachedHtml, />42\.3</);

  const staleHtml = renderHero(
    makeOverview({
      data_status: "STALE",
      air_quality_data_status: "STALE",
      cached: true,
      is_stale: true,
      cache_age_seconds: 1200,
    })
  );
  assert.match(staleHtml, /STALE CACHE \(20m\)/);
  assert.match(staleHtml, />42\.3</);
});

test("UPSTREAM_UNAVAILABLE suppresses PM2.5, band, summary, and nominal protocol", () => {
  const html = renderHero(
    makeOverview({
      data_status: "UPSTREAM_UNAVAILABLE",
      air_quality_data_status: "UPSTREAM_UNAVAILABLE",
      weather_data_status: "UPSTREAM_UNAVAILABLE",
      air_quality: {
        time: "2026-11-25T23:00",
        pm2_5: null,
        us_aqi: null,
        cpcb_category_estimate: "Unavailable",
      },
      safety_trigger: {
        is_severe_protocol_active: false,
        trigger_type: null,
        reason: "Upstream atmospheric data unavailable",
        source_type: "UPSTREAM_UNAVAILABLE",
      },
    })
  );
  assert.match(html, />--</);
  assert.match(html, /UNAVAILABLE \(UPSTREAM\)/);
  assert.match(html, /Air Quality Band: Unavailable/);
  assert.match(html, /Environmental Protocol Status Unavailable/);
  assert.doesNotMatch(html, /Nominal Urban Environmental Protocol/);
  assert.doesNotMatch(html, /Atmospheric boundary layer conditions within manageable baseline parameters/);
});

test("OFFLINE_FALLBACK never displays fallback PM2.5 (38.5) or nominal protocol", () => {
  const html = renderHero(
    makeOverview({
      data_status: "OFFLINE_FALLBACK",
      air_quality_data_status: "OFFLINE_FALLBACK",
      weather_data_status: "OFFLINE_FALLBACK",
      air_quality: {
        time: "2026-11-25T23:00",
        pm2_5: 38.5,
        us_aqi: 108,
        cpcb_category_estimate: "Moderate",
      },
    })
  );
  assert.match(html, />--</);
  assert.doesNotMatch(html, />38\.5</);
  assert.doesNotMatch(html, />108</);
  assert.match(html, /FALLBACK \(OFFLINE\)/);
  assert.match(html, /Air Quality Band: Unavailable/);
  assert.match(html, /Environmental Protocol Status Unavailable/);
  assert.doesNotMatch(html, /Nominal Urban Environmental Protocol/);
});

test("Partial availability: valid AQ PM2.5 is preserved when only weather is UPSTREAM_UNAVAILABLE", () => {
  const html = renderHero(
    makeOverview({
      data_status: "UPSTREAM_UNAVAILABLE",
      air_quality_data_status: "LIVE",
      weather_data_status: "UPSTREAM_UNAVAILABLE",
      air_quality: {
        time: "2026-11-25T23:00",
        pm2_5: 42.3,
        us_aqi: 112,
        cpcb_category_estimate: "Satisfactory",
      },
    })
  );
  assert.match(html, />42\.3</);
  assert.match(html, /Model-Derived Air Quality Band: Satisfactory/);
  assert.match(html, /Nominal Urban Environmental Protocol/);
  assert.match(html, /UNAVAILABLE \(UPSTREAM\)/);
});
