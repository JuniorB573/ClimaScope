"""Hardened HTTP client for Open-Meteo forecast and historical archive APIs."""

from __future__ import annotations

import datetime as dt
import logging
from typing import Any

import pandas as pd
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from climascope.config import DEFAULT_SETTINGS, Settings
from climascope.validation import (
    ValidationError,
    validate_coordinates,
    validate_daily_payload,
    validate_https_url,
)

logger = logging.getLogger(__name__)


class WeatherDataError(RuntimeError):
    """Sanitized error raised when weather data cannot be fetched or validated."""


def _build_session(max_retries: int) -> requests.Session:
    session = requests.Session()
    retry = Retry(
        total=max_retries,
        connect=max_retries,
        read=max_retries,
        status=max_retries,
        backoff_factor=0.5,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=("GET",),
        raise_on_status=False,
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("https://", adapter)
    session.headers.update({"User-Agent": "ClimaScope/1.0 (+https://github.com/JuniorB573/ClimaScope)"})
    return session


class OpenMeteoClient:
    """Safe, retry-enabled Open-Meteo client with strict TLS and schema checks."""

    def __init__(
        self,
        settings: Settings = DEFAULT_SETTINGS,
        session: requests.Session | None = None,
    ) -> None:
        self.settings = settings
        self.forecast_url = validate_https_url(settings.forecast_url)
        self.archive_url = validate_https_url(settings.archive_url)
        self._session = session or _build_session(settings.max_retries)

    def _get_json(self, url: str, params: dict[str, Any], timeout: float) -> Any:
        try:
            response = self._session.get(url, params=params, timeout=timeout, verify=True)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as exc:
            logger.warning("Open-Meteo HTTP request failed: %s", type(exc).__name__)
            raise WeatherDataError("Unable to reach the weather data service.") from exc
        except ValueError as exc:
            logger.warning("Open-Meteo returned invalid JSON.")
            raise WeatherDataError("Received malformed data from the weather service.") from exc

    def _fetch_daily(
        self,
        url: str,
        params: dict[str, Any],
        timeout: float,
        required_keys: tuple[str, ...],
        error_message: str,
    ) -> tuple[pd.DatetimeIndex, dict[str, list[Any]]]:
        payload = self._get_json(url, params=params, timeout=timeout)
        try:
            daily = validate_daily_payload(
                payload,
                required_keys=required_keys,
                max_records=self.settings.max_daily_records,
            )
            dates = pd.to_datetime(daily["time"], format="%Y-%m-%d", errors="raise")
        except (ValidationError, ValueError, TypeError) as exc:
            logger.warning("Invalid Open-Meteo payload structure: %s", exc)
            raise WeatherDataError(error_message) from exc
        return dates, daily

    def fetch_recent(self, lat: float, lon: float) -> pd.DataFrame:
        """Fetch recent past and 7-day forecast daily weather for validated coordinates."""
        coords = validate_coordinates(lat, lon)
        params = {
            "latitude": coords.lat,
            "longitude": coords.lon,
            "daily": "precipitation_sum,temperature_2m_max,temperature_2m_min",
            "past_days": self.settings.recent_days,
            "forecast_days": self.settings.forecast_days,
            "timezone": "auto",
        }
        dates, daily = self._fetch_daily(
            self.forecast_url,
            params=params,
            timeout=self.settings.request_timeout_s,
            required_keys=("precipitation_sum", "temperature_2m_max", "temperature_2m_min"),
            error_message="Unexpected forecast data format received.",
        )
        return pd.DataFrame(
            {
                "date": dates,
                "rain": pd.to_numeric(pd.Series(daily["precipitation_sum"]), errors="coerce"),
                "tmax": pd.to_numeric(pd.Series(daily["temperature_2m_max"]), errors="coerce"),
                "tmin": pd.to_numeric(pd.Series(daily["temperature_2m_min"]), errors="coerce"),
            }
        )

    def fetch_normal_rain(
        self,
        lat: float,
        lon: float,
        start: dt.date,
        end: dt.date,
        reference_year: int | None = None,
    ) -> float:
        """Compute multi-year average rainfall (mm) for the same calendar window."""
        coords = validate_coordinates(lat, lon)
        if start > end:
            raise ValidationError("start date must not be after end date.")

        this_year = reference_year or dt.date.today().year
        first_year = this_year - self.settings.normal_years
        crosses_year = (start.month, start.day) > (end.month, end.day) or start.year < end.year
        archive_start_year = first_year - 1 if crosses_year else first_year

        params = {
            "latitude": coords.lat,
            "longitude": coords.lon,
            "start_date": f"{archive_start_year}-01-01",
            "end_date": f"{this_year - 1}-12-31",
            "daily": "precipitation_sum",
            "timezone": "auto",
        }
        dates, daily = self._fetch_daily(
            self.archive_url,
            params=params,
            timeout=self.settings.archive_timeout_s,
            required_keys=("precipitation_sum",),
            error_message="Unexpected historical data format received.",
        )
        hist = pd.DataFrame(
            {
                "date": dates,
                "rain": pd.to_numeric(pd.Series(daily["precipitation_sum"]), errors="coerce").fillna(0.0),
            }
        )

        totals: list[float] = []
        for year in range(first_year, this_year):
            try:
                window_start = pd.Timestamp(start.replace(year=year))
                window_end = pd.Timestamp(end.replace(year=year))
            except ValueError:  # 29 February in a non-leap year
                continue
            if window_start > window_end:
                window_start = pd.Timestamp(start.replace(year=year - 1))

            window = hist[(hist["date"] >= window_start) & (hist["date"] <= window_end)]
            if not window.empty:
                totals.append(float(window["rain"].sum()))

        return float(sum(totals) / len(totals)) if totals else float("nan")
