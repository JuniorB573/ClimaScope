"""Application configuration, climate thresholds, and demo presets."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    """Immutable settings controlling data windows, thresholds, and HTTP bounds."""

    recent_days: int = 30
    forecast_days: int = 7
    normal_years: int = 10

    dry_mm_threshold: float = 1.0
    heat_c_threshold: float = 35.0
    heavy_rain_mm_threshold: float = 20.0

    forecast_url: str = "https://api.open-meteo.com/v1/forecast"
    archive_url: str = "https://archive-api.open-meteo.com/v1/archive"

    request_timeout_s: float = 15.0
    archive_timeout_s: float = 30.0
    max_retries: int = 3
    max_daily_records: int = 5000


DEFAULT_SETTINGS = Settings()


@dataclass(frozen=True)
class LocationPreset:
    """Quick-select agricultural reference location for demos and rapid checks."""

    key: str
    lat: float
    lon: float
    zoom: int = 6


LOCATION_PRESETS: tuple[LocationPreset, ...] = (
    LocationPreset(key="parakou_bj", lat=9.337, lon=2.630),
    LocationPreset(key="niamey_ne", lat=13.512, lon=2.113),
    LocationPreset(key="nakuru_ke", lat=-0.303, lon=36.080),
    LocationPreset(key="anantapur_in", lat=14.682, lon=77.601),
    LocationPreset(key="cusco_pe", lat=-13.532, lon=-71.967),
)
