"""Pure climate risk calculations and indicative agronomic advice."""

from __future__ import annotations

import datetime as dt
import math
from dataclasses import dataclass
from typing import Literal

import pandas as pd

from climascope.config import DEFAULT_SETTINGS, Settings

RiskLevel = Literal["Low", "Medium", "High"]


@dataclass(frozen=True)
class MessageItem:
    """Structured message identifier with formatting parameters."""

    code: str
    params: tuple[tuple[str, int | float | str], ...] = ()

    def as_dict(self) -> dict[str, int | float | str]:
        """Return parameters as a plain dictionary for string formatting."""
        return dict(self.params)


@dataclass(frozen=True)
class ClimateIndicators:
    """Aggregated climate indicators derived from recent and forecast daily weather."""

    rain_total: float
    normal_mm: float
    anomaly_pct: float
    dry_spell: int
    heat_days: int
    heavy_days: int
    tmax_mean: float
    forecast_rain: float
    forecast_tmax: float
    past: pd.DataFrame
    future: pd.DataFrame


@dataclass(frozen=True)
class RiskAssessment:
    """Result of the additive climate risk scoring model."""

    level: RiskLevel
    score: int
    reasons: tuple[MessageItem, ...]


def longest_dry_spell(rain: pd.Series, dry_mm_threshold: float = DEFAULT_SETTINGS.dry_mm_threshold) -> int:
    """Return the longest consecutive sequence of days with rainfall below threshold."""
    best = 0
    current = 0
    for value in rain:
        if pd.isna(value) or float(value) < dry_mm_threshold:
            current += 1
            if current > best:
                best = current
        else:
            current = 0
    return best


def compute_indicators(
    df: pd.DataFrame,
    normal_mm: float,
    today: dt.date | None = None,
    settings: Settings = DEFAULT_SETTINGS,
) -> ClimateIndicators:
    """Compute recent rainfall, dry-spell, heat, heavy-rain, and forecast indicators."""
    ref_day = pd.Timestamp(today or dt.date.today())
    past = df[df["date"] <= ref_day].copy()
    future = df[df["date"] > ref_day].copy()

    past_rain = past["rain"].fillna(0.0)
    rain_total = float(past_rain.sum()) if len(past) else 0.0

    has_valid_normal = not math.isnan(normal_mm) and normal_mm > 0.0
    anomaly_pct = (rain_total - normal_mm) / normal_mm * 100.0 if has_valid_normal else float("nan")

    tmax_mean = float(past["tmax"].mean()) if len(past) and not past["tmax"].isna().all() else float("nan")
    forecast_rain = float(future["rain"].fillna(0.0).sum()) if len(future) else 0.0
    forecast_tmax = (
        float(future["tmax"].max()) if len(future) and not future["tmax"].isna().all() else float("nan")
    )

    return ClimateIndicators(
        rain_total=rain_total,
        normal_mm=normal_mm,
        anomaly_pct=anomaly_pct,
        dry_spell=longest_dry_spell(past_rain, settings.dry_mm_threshold),
        heat_days=int((past["tmax"] >= settings.heat_c_threshold).sum()) if len(past) else 0,
        heavy_days=int((past_rain >= settings.heavy_rain_mm_threshold).sum()) if len(past) else 0,
        tmax_mean=tmax_mean,
        forecast_rain=forecast_rain,
        forecast_tmax=forecast_tmax,
        past=past,
        future=future,
    )


def assess_risk(
    ind: ClimateIndicators,
    settings: Settings = DEFAULT_SETTINGS,
) -> RiskAssessment:
    """Compute an additive climate risk score (Low / Medium / High) with structured reasons."""
    score = 0
    reasons: list[MessageItem] = []

    if not math.isnan(ind.anomaly_pct):
        if ind.anomaly_pct <= -40.0:
            score += 2
            reasons.append(MessageItem("rain_far_below_normal"))
        elif ind.anomaly_pct <= -20.0:
            score += 1
            reasons.append(MessageItem("rain_below_normal"))
        elif ind.anomaly_pct >= 60.0:
            score += 1
            reasons.append(MessageItem("rain_far_above_normal"))

    if ind.dry_spell >= 14:
        score += 2
        reasons.append(MessageItem("dry_spell_long", (("days", ind.dry_spell),)))
    elif ind.dry_spell >= 7:
        score += 1
        reasons.append(MessageItem("dry_spell_moderate", (("days", ind.dry_spell),)))

    if ind.heat_days >= 10:
        score += 2
        reasons.append(
            MessageItem(
                "heat_days_high",
                (("days", ind.heat_days), ("threshold", round(settings.heat_c_threshold))),
            )
        )
    elif ind.heat_days >= 3:
        score += 1
        reasons.append(MessageItem("heat_days_moderate", (("days", ind.heat_days),)))

    if ind.heavy_days >= 3:
        score += 2
        reasons.append(
            MessageItem(
                "heavy_rain_high",
                (("days", ind.heavy_days), ("threshold", round(settings.heavy_rain_mm_threshold))),
            )
        )
    elif ind.heavy_days >= 1:
        score += 1
        reasons.append(MessageItem("heavy_rain_moderate", (("days", ind.heavy_days),)))

    level: RiskLevel = "High" if score >= 5 else "Medium" if score >= 2 else "Low"
    if not reasons:
        reasons.append(MessageItem("no_anomaly"))

    return RiskAssessment(level=level, score=score, reasons=tuple(reasons))


def generate_crop_advice(ind: ClimateIndicators, level: RiskLevel) -> tuple[MessageItem, ...]:
    """Return indicative crop and timing advice codes (requires local agronomy validation)."""
    tips: list[MessageItem] = []

    t_mean = ind.tmax_mean
    normal = ind.normal_mm
    if math.isnan(t_mean):
        tips.append(MessageItem("zone_unknown"))
    elif t_mean >= 30.0 and not math.isnan(normal) and normal < 100.0:
        tips.append(MessageItem("zone_hot_dry"))
    elif t_mean >= 27.0:
        tips.append(MessageItem("zone_warm"))
    elif t_mean >= 18.0:
        tips.append(MessageItem("zone_mild"))
    else:
        tips.append(MessageItem("zone_cool"))

    level_code_map: dict[RiskLevel, str] = {
        "High": "timing_high",
        "Medium": "timing_medium",
        "Low": "timing_low",
    }
    tips.append(MessageItem(level_code_map[level]))

    if ind.dry_spell >= 7:
        tips.append(MessageItem("action_dry_spell"))
    if ind.heavy_days >= 1:
        tips.append(MessageItem("action_heavy_rain"))

    return tuple(tips)
