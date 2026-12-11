"""Tests for OpenMeteoClient with mocked HTTP responses."""

from __future__ import annotations

import datetime as dt
from typing import Any
from unittest.mock import MagicMock

import pytest
import requests

from climascope.client import OpenMeteoClient, WeatherDataError
from climascope.config import Settings
from climascope.validation import ValidationError


def _mock_session(payload: Any = None, side_effect: Exception | None = None) -> MagicMock:
    session = MagicMock(spec=requests.Session)
    if side_effect is not None:
        session.get.side_effect = side_effect
        return session

    response = MagicMock()
    response.raise_for_status.return_value = None
    response.json.return_value = payload
    session.get.return_value = response
    return session


class TestOpenMeteoClientFetchRecent:
    def test_default_session_configures_https_retries_and_user_agent(self) -> None:
        client = OpenMeteoClient()
        assert "ClimaScope/" in str(client._session.headers.get("User-Agent", ""))
        adapter = client._session.get_adapter("https://api.open-meteo.com")
        assert adapter.max_retries.total == client.settings.max_retries

    def test_parses_valid_forecast_payload(self) -> None:
        payload = {
            "daily": {
                "time": ["2026-06-14", "2026-06-15", "2026-06-16"],
                "precipitation_sum": [0.0, 12.5, None],
                "temperature_2m_max": [33.0, 31.0, 30.5],
                "temperature_2m_min": [22.0, 21.0, 20.5],
            }
        }
        client = OpenMeteoClient(session=_mock_session(payload))
        df = client.fetch_recent(9.337, 2.630)

        assert list(df.columns) == ["date", "rain", "tmax", "tmin"]
        assert len(df) == 3
        assert df["rain"].iloc[1] == pytest.approx(12.5)
        assert pd_isna(df["rain"].iloc[2])

    def test_rejects_invalid_coordinates_before_network_call(self) -> None:
        session = _mock_session({})
        client = OpenMeteoClient(session=session)
        with pytest.raises(ValidationError):
            client.fetch_recent(95.0, 2.0)
        session.get.assert_not_called()

    def test_sanitizes_request_exceptions(self) -> None:
        secret_url_error = requests.ConnectionError("Failed to resolve https://internal-detail")
        client = OpenMeteoClient(session=_mock_session(side_effect=secret_url_error))
        with pytest.raises(WeatherDataError) as exc_info:
            client.fetch_recent(9.3, 2.6)
        assert "internal-detail" not in str(exc_info.value)

    def test_rejects_malformed_api_payload(self) -> None:
        client = OpenMeteoClient(session=_mock_session({"daily": {"time": ["not-a-date"]}}))
        with pytest.raises(WeatherDataError):
            client.fetch_recent(9.3, 2.6)

    def test_rejects_invalid_json_response(self) -> None:
        session = _mock_session({})
        session.get.return_value.json.side_effect = ValueError("Invalid JSON")
        client = OpenMeteoClient(session=session)
        with pytest.raises(WeatherDataError):
            client.fetch_recent(9.3, 2.6)


class TestOpenMeteoClientFetchNormalRain:
    def test_computes_cross_year_normal_including_first_year(self) -> None:
        settings = Settings(normal_years=2)
        # Reference year 2026 -> years 2024 and 2025; window Dec 15 -> Jan 14 crosses New Year
        payload = {
            "daily": {
                "time": [
                    "2023-12-20",
                    "2024-01-05",
                    "2024-12-20",
                    "2025-01-05",
                ],
                "precipitation_sum": [10.0, 20.0, 30.0, 40.0],
            }
        }
        session = _mock_session(payload)
        client = OpenMeteoClient(settings=settings, session=session)

        normal = client.fetch_normal_rain(
            9.337,
            2.630,
            start=dt.date(2025, 12, 15),
            end=dt.date(2026, 1, 14),
            reference_year=2026,
        )

        # Year 2024 window (2023-12-15..2024-01-14) = 30.0; Year 2025 window = 70.0 -> mean 50.0
        assert normal == pytest.approx(50.0)
        call_params = session.get.call_args.kwargs["params"]
        assert call_params["start_date"] == "2023-01-01"
        assert call_params["end_date"] == "2025-12-31"

    def test_rejects_inverted_date_range(self) -> None:
        client = OpenMeteoClient(session=_mock_session({}))
        with pytest.raises(ValidationError):
            client.fetch_normal_rain(9.3, 2.6, dt.date(2026, 6, 15), dt.date(2026, 6, 1))

    def test_skips_feb29_in_non_leap_years_and_empty_windows(self) -> None:
        import math

        settings = Settings(normal_years=3)
        # Reference year 2026 -> years 2023 (non-leap), 2024 (leap), 2025 (non-leap)
        payload = {
            "daily": {
                "time": ["2024-02-29", "2024-03-01"],
                "precipitation_sum": [12.0, 8.0],
            }
        }
        client = OpenMeteoClient(settings=settings, session=_mock_session(payload))
        normal = client.fetch_normal_rain(
            9.3,
            2.6,
            start=dt.date(2024, 2, 29),
            end=dt.date(2024, 3, 2),
            reference_year=2026,
        )
        assert normal == pytest.approx(20.0)

        # Empty windows across all years returns NaN
        no_match_payload = {
            "daily": {
                "time": ["2020-01-01"],
                "precipitation_sum": [5.0],
            }
        }
        empty_client = OpenMeteoClient(settings=settings, session=_mock_session(no_match_payload))
        nan_normal = empty_client.fetch_normal_rain(
            9.3,
            2.6,
            start=dt.date(2026, 6, 1),
            end=dt.date(2026, 6, 10),
            reference_year=2026,
        )
        assert math.isnan(nan_normal)


def pd_isna(value: Any) -> bool:
    import pandas as pd

    return bool(pd.isna(value))
