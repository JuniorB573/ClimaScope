"""Shared pytest fixtures for ClimaScope tests."""

from __future__ import annotations

import datetime as dt

import pandas as pd
import pytest


@pytest.fixture
def sample_weather_df() -> pd.DataFrame:
    """Create 31 past days (ending on 2026-06-15) + 7 forecast days of sample weather."""
    ref_day = dt.date(2026, 6, 15)
    dates = [pd.Timestamp(ref_day - dt.timedelta(days=30) + dt.timedelta(days=i)) for i in range(38)]
    rain = [0.0] * 10 + [5.0] * 10 + [25.0] * 2 + [0.5] * 9 + [12.0] * 7
    tmax = [36.0] * 5 + [30.0] * 26 + [33.0] * 7
    tmin = [22.0] * 38
    return pd.DataFrame({"date": dates, "rain": rain, "tmax": tmax, "tmin": tmin})
