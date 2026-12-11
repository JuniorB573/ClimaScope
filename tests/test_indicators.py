"""Tests for climate risk indicators, scoring, and agronomic advice."""

from __future__ import annotations

import datetime as dt
import math

import pandas as pd
import pytest

from climascope.indicators import (
    ClimateIndicators,
    assess_risk,
    compute_indicators,
    generate_crop_advice,
    longest_dry_spell,
)


def _make_indicators(
    *,
    anomaly_pct: float = 0.0,
    dry_spell: int = 2,
    heat_days: int = 0,
    heavy_days: int = 0,
    tmax_mean: float = 25.0,
    normal_mm: float = 120.0,
) -> ClimateIndicators:
    empty = pd.DataFrame(columns=["date", "rain", "tmax", "tmin"])
    return ClimateIndicators(
        rain_total=100.0,
        normal_mm=normal_mm,
        anomaly_pct=anomaly_pct,
        dry_spell=dry_spell,
        heat_days=heat_days,
        heavy_days=heavy_days,
        tmax_mean=tmax_mean,
        forecast_rain=15.0,
        forecast_tmax=31.0,
        past=empty,
        future=empty,
    )


class TestLongestDrySpell:
    def test_empty_series_returns_zero(self) -> None:
        assert longest_dry_spell(pd.Series([], dtype=float)) == 0

    def test_exact_threshold_breaks_dry_spell(self) -> None:
        rain = pd.Series([0.0, 0.9, 1.0, 0.0, 0.5, 0.2])
        assert longest_dry_spell(rain, dry_mm_threshold=1.0) == 3

    def test_nan_counts_as_dry_day(self) -> None:
        rain = pd.Series([0.0, float("nan"), 0.0, 5.0])
        assert longest_dry_spell(rain) == 3


class TestComputeIndicators:
    def test_computes_expected_past_and_future_metrics(self, sample_weather_df: pd.DataFrame) -> None:
        ind = compute_indicators(sample_weather_df, normal_mm=200.0, today=dt.date(2026, 6, 15))
        assert ind.rain_total == pytest.approx(104.5)
        assert ind.anomaly_pct == pytest.approx((104.5 - 200.0) / 200.0 * 100.0)
        assert ind.dry_spell == 10
        assert ind.heat_days == 5
        assert ind.heavy_days == 2
        assert ind.forecast_rain == pytest.approx(84.0)
        assert ind.forecast_tmax == pytest.approx(33.0)

    def test_handles_zero_or_nan_normal_without_error(self, sample_weather_df: pd.DataFrame) -> None:
        ind_zero = compute_indicators(sample_weather_df, normal_mm=0.0, today=dt.date(2026, 6, 15))
        ind_nan = compute_indicators(sample_weather_df, normal_mm=float("nan"), today=dt.date(2026, 6, 15))
        assert math.isnan(ind_zero.anomaly_pct)
        assert math.isnan(ind_nan.anomaly_pct)

    def test_handles_all_nan_temperatures(self) -> None:
        today = dt.date(2026, 6, 15)
        df = pd.DataFrame(
            {
                "date": [pd.Timestamp(today), pd.Timestamp(today + dt.timedelta(days=1))],
                "rain": [2.0, 4.0],
                "tmax": [float("nan"), float("nan")],
                "tmin": [float("nan"), float("nan")],
            }
        )
        ind = compute_indicators(df, normal_mm=10.0, today=today)
        assert math.isnan(ind.tmax_mean)
        assert math.isnan(ind.forecast_tmax)


class TestAssessRisk:
    def test_low_risk_no_anomaly(self) -> None:
        risk = assess_risk(_make_indicators())
        assert risk.level == "Low"
        assert risk.score == 0
        assert [r.code for r in risk.reasons] == ["no_anomaly"]

    def test_medium_risk_boundary(self) -> None:
        # -25% anomaly (+1) and 7-day dry spell (+1) => score 2 => Medium
        risk = assess_risk(_make_indicators(anomaly_pct=-25.0, dry_spell=7))
        assert risk.level == "Medium"
        assert risk.score == 2
        assert {r.code for r in risk.reasons} == {"rain_below_normal", "dry_spell_moderate"}

    def test_high_risk_boundary(self) -> None:
        # -45% anomaly (+2), 14-day dry spell (+2), 3 heat days (+1) => score 5 => High
        risk = assess_risk(_make_indicators(anomaly_pct=-45.0, dry_spell=14, heat_days=3))
        assert risk.level == "High"
        assert risk.score == 5
        assert {r.code for r in risk.reasons} == {
            "rain_far_below_normal",
            "dry_spell_long",
            "heat_days_moderate",
        }

    def test_flood_and_heavy_rain_risk(self) -> None:
        risk = assess_risk(_make_indicators(anomaly_pct=75.0, heavy_days=3))
        assert risk.level == "Medium"
        assert risk.score == 3
        assert {r.code for r in risk.reasons} == {"rain_far_above_normal", "heavy_rain_high"}

    def test_high_heat_days_and_nan_anomaly(self) -> None:
        risk = assess_risk(_make_indicators(anomaly_pct=float("nan"), dry_spell=0, heat_days=10))
        assert risk.level == "Medium"
        assert risk.score == 2
        assert [r.code for r in risk.reasons] == ["heat_days_high"]


class TestCropAdvice:
    @pytest.mark.parametrize(
        ("tmax_mean", "normal_mm", "expected_zone"),
        [
            (32.0, 80.0, "zone_hot_dry"),
            (28.0, 150.0, "zone_warm"),
            (21.0, 120.0, "zone_mild"),
            (14.0, 120.0, "zone_cool"),
            (float("nan"), 120.0, "zone_unknown"),
        ],
    )
    def test_selects_expected_climate_zone(
        self, tmax_mean: float, normal_mm: float, expected_zone: str
    ) -> None:
        ind = _make_indicators(tmax_mean=tmax_mean, normal_mm=normal_mm)
        codes = [tip.code for tip in generate_crop_advice(ind, "Low")]
        assert codes[0] == expected_zone
        assert codes[1] == "timing_low"

    def test_includes_dry_and_heavy_rain_actions(self) -> None:
        ind = _make_indicators(dry_spell=9, heavy_days=2)
        codes = [tip.code for tip in generate_crop_advice(ind, "High")]
        assert "timing_high" in codes
        assert "action_dry_spell" in codes
        assert "action_heavy_rain" in codes
