"""Tests for input, URL, and Open-Meteo payload validation."""

from __future__ import annotations

import math

import pytest

from climascope.validation import (
    Coordinates,
    ValidationError,
    validate_coordinates,
    validate_daily_payload,
    validate_https_url,
)


class TestValidateCoordinates:
    def test_valid_coordinates_are_normalized(self) -> None:
        assert validate_coordinates(9.33719, 2.63011, precision=3) == Coordinates(9.337, 2.63)

    def test_boundary_coordinates_are_accepted(self) -> None:
        assert validate_coordinates(-90, -180) == Coordinates(-90.0, -180.0)
        assert validate_coordinates(90, 180) == Coordinates(90.0, 180.0)

    @pytest.mark.parametrize(
        ("lat", "lon"),
        [
            (-90.01, 0.0),
            (90.01, 0.0),
            (0.0, -180.01),
            (0.0, 180.01),
            (math.nan, 0.0),
            (0.0, math.inf),
            (-math.inf, 0.0),
            (True, 0.0),
            (0.0, False),
            ("9.3", 2.6),
            (None, 2.6),
        ],
    )
    def test_invalid_coordinates_raise(self, lat: object, lon: object) -> None:
        with pytest.raises(ValidationError):
            validate_coordinates(lat, lon)


class TestValidateHttpsUrl:
    def test_accepts_https_url(self) -> None:
        assert (
            validate_https_url(" https://api.open-meteo.com/v1/forecast ")
            == "https://api.open-meteo.com/v1/forecast"
        )

    @pytest.mark.parametrize(
        "bad_url",
        [
            "",
            "   ",
            "http://api.open-meteo.com/v1/forecast",
            "file:///etc/passwd",
            "https://",
            "ftp://example.com/data",
        ],
    )
    def test_rejects_non_https_or_malformed_urls(self, bad_url: str) -> None:
        with pytest.raises(ValidationError):
            validate_https_url(bad_url)


class TestValidateDailyPayload:
    def test_valid_payload_succeeds(self) -> None:
        payload = {
            "daily": {
                "time": ["2026-06-01", "2026-06-02"],
                "precipitation_sum": [0.0, None],
            }
        }
        result = validate_daily_payload(payload, required_keys=("precipitation_sum",))
        assert result["time"] == ["2026-06-01", "2026-06-02"]
        assert result["precipitation_sum"] == [0.0, None]

    def test_rejects_non_dict_payload(self) -> None:
        with pytest.raises(ValidationError):
            validate_daily_payload(["bad"], required_keys=("precipitation_sum",))

    def test_rejects_missing_daily_key(self) -> None:
        with pytest.raises(ValidationError):
            validate_daily_payload({}, required_keys=("precipitation_sum",))

    def test_rejects_empty_daily_series(self) -> None:
        payload = {"daily": {"time": [], "precipitation_sum": []}}
        with pytest.raises(ValidationError):
            validate_daily_payload(payload, required_keys=("precipitation_sum",))

    def test_rejects_invalid_time_entry(self) -> None:
        payload = {"daily": {"time": [""], "precipitation_sum": [1.0]}}
        with pytest.raises(ValidationError):
            validate_daily_payload(payload, required_keys=("precipitation_sum",))

    def test_rejects_mismatched_lengths(self) -> None:
        payload = {
            "daily": {
                "time": ["2026-06-01", "2026-06-02"],
                "precipitation_sum": [1.0],
            }
        }
        with pytest.raises(ValidationError):
            validate_daily_payload(payload, required_keys=("precipitation_sum",))

    def test_rejects_oversized_payload(self) -> None:
        payload = {
            "daily": {
                "time": ["2026-06-01", "2026-06-02", "2026-06-03"],
                "precipitation_sum": [1.0, 2.0, 3.0],
            }
        }
        with pytest.raises(ValidationError):
            validate_daily_payload(payload, required_keys=("precipitation_sum",), max_records=2)

    def test_rejects_boolean_or_string_in_numeric_series(self) -> None:
        for bad_val in (True, "12.5", float("nan")):
            payload = {
                "daily": {
                    "time": ["2026-06-01"],
                    "precipitation_sum": [bad_val],
                }
            }
            with pytest.raises(ValidationError):
                validate_daily_payload(payload, required_keys=("precipitation_sum",))
