"""Input, URL, and external API payload validation helpers."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlparse


class ValidationError(ValueError):
    """Raised when user inputs or external API payloads fail validation."""


@dataclass(frozen=True)
class Coordinates:
    """Validated geographic coordinates (WGS84 decimal degrees)."""

    lat: float
    lon: float


def _parse_finite_float(value: Any, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValidationError(f"{name} must be a numeric value.")
    parsed = float(value)
    if not math.isfinite(parsed):
        raise ValidationError(f"{name} must be a finite number.")
    return parsed


def validate_coordinates(lat: Any, lon: Any, precision: int = 4) -> Coordinates:
    """Validate WGS84 latitude/longitude bounds and return normalized Coordinates."""
    parsed_lat = _parse_finite_float(lat, "latitude")
    parsed_lon = _parse_finite_float(lon, "longitude")

    if not (-90.0 <= parsed_lat <= 90.0):
        raise ValidationError("latitude must be between -90 and 90 degrees.")
    if not (-180.0 <= parsed_lon <= 180.0):
        raise ValidationError("longitude must be between -180 and 180 degrees.")

    return Coordinates(lat=round(parsed_lat, precision), lon=round(parsed_lon, precision))


def validate_https_url(url: str) -> str:
    """Ensure API endpoints use HTTPS with an explicit network host."""
    if not isinstance(url, str) or not url.strip():
        raise ValidationError("URL must be a non-empty string.")
    parsed = urlparse(url.strip())
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValidationError("API endpoints must use HTTPS with a valid host.")
    return url.strip()


def validate_daily_payload(
    payload: Any,
    required_keys: tuple[str, ...],
    max_records: int = 5000,
) -> dict[str, list[Any]]:
    """Validate Open-Meteo 'daily' response structure, lengths, and value types."""
    if not isinstance(payload, dict):
        raise ValidationError("Weather API response must be a JSON object.")

    daily = payload.get("daily")
    if not isinstance(daily, dict):
        raise ValidationError("Weather API response is missing a 'daily' object.")

    all_keys = ("time", *required_keys)
    expected_len: int | None = None

    for key in all_keys:
        series = daily.get(key)
        if not isinstance(series, list):
            raise ValidationError(f"Weather API 'daily.{key}' must be a list.")
        if expected_len is None:
            expected_len = len(series)
            if expected_len == 0:
                raise ValidationError("Weather API returned an empty daily series.")
            if expected_len > max_records:
                raise ValidationError("Weather API response exceeds maximum record limit.")
        elif len(series) != expected_len:
            raise ValidationError("Weather API 'daily' series lengths do not match.")

    for item in daily["time"]:
        if not isinstance(item, str) or not item:
            raise ValidationError("Weather API 'daily.time' contains an invalid date entry.")

    for key in required_keys:
        for item in daily[key]:
            if item is None:
                continue
            if isinstance(item, bool) or not isinstance(item, (int, float)):
                raise ValidationError(f"Weather API 'daily.{key}' contains a non-numeric value.")
            if not math.isfinite(float(item)):
                raise ValidationError(f"Weather API 'daily.{key}' contains a non-finite number.")

    return {key: daily[key] for key in all_keys}
