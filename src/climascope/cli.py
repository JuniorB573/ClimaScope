"""Lightweight command-line interface for ClimaScope."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import sys
from collections.abc import Sequence

from climascope.client import OpenMeteoClient, WeatherDataError
from climascope.config import DEFAULT_SETTINGS, LOCATION_PRESETS
from climascope.i18n import DEFAULT_LANGUAGE, format_message, resolve_language, t
from climascope.indicators import assess_risk, compute_indicators, generate_crop_advice
from climascope.validation import ValidationError, validate_coordinates


def _build_parser() -> argparse.ArgumentParser:
    preset_keys = ", ".join(p.key for p in LOCATION_PRESETS)
    parser = argparse.ArgumentParser(
        prog="climascope",
        description="Analyze 30-day agricultural climate risk using Open-Meteo open data.",
    )
    parser.add_argument("--lat", type=float, help="Latitude in decimal degrees (-90 to 90).")
    parser.add_argument("--lon", type=float, help="Longitude in decimal degrees (-180 to 180).")
    parser.add_argument(
        "--preset",
        choices=[p.key for p in LOCATION_PRESETS],
        help=f"Use a built-in agricultural preset ({preset_keys}).",
    )
    parser.add_argument(
        "--lang",
        default=DEFAULT_LANGUAGE,
        help="Output language or BCP-47 locale (e.g. en, en-NG, fr-BJ, es-PE). Default: en.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="as_json",
        help="Emit machine-readable JSON output.",
    )
    return parser


def _resolve_coordinates(args: argparse.Namespace) -> tuple[float, float]:
    if args.preset:
        preset = next(p for p in LOCATION_PRESETS if p.key == args.preset)
        return preset.lat, preset.lon
    if args.lat is None or args.lon is None:
        raise ValidationError("Provide both --lat and --lon, or select a --preset.")
    coords = validate_coordinates(args.lat, args.lon, precision=4)
    return coords.lat, coords.lon


def run_cli(argv: Sequence[str] | None = None, client: OpenMeteoClient | None = None) -> int:
    """Execute the ClimaScope CLI and return an exit status code."""
    parser = _build_parser()
    args = parser.parse_args(argv)
    lang = resolve_language(args.lang)

    try:
        lat, lon = _resolve_coordinates(args)
        api = client or OpenMeteoClient(settings=DEFAULT_SETTINGS)
        df = api.fetch_recent(lat, lon)
        today = dt.date.today()
        normal = api.fetch_normal_rain(
            lat,
            lon,
            today - dt.timedelta(days=DEFAULT_SETTINGS.recent_days),
            today,
        )
        ind = compute_indicators(df, normal, today=today)
        risk = assess_risk(ind)
        advice = generate_crop_advice(ind, risk.level)
    except (ValidationError, WeatherDataError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    if args.as_json:
        payload = {
            "location": {"lat": lat, "lon": lon},
            "risk": {
                "level": risk.level,
                "score": risk.score,
                "reasons": [format_message(r, lang) for r in risk.reasons],
            },
            "indicators": {
                "rain_total_mm": round(ind.rain_total, 2),
                "normal_mm": None if math.isnan(ind.normal_mm) else round(ind.normal_mm, 2),
                "anomaly_pct": None if math.isnan(ind.anomaly_pct) else round(ind.anomaly_pct, 1),
                "longest_dry_spell_days": ind.dry_spell,
                "heat_days": ind.heat_days,
                "heavy_rain_days": ind.heavy_days,
                "forecast_rain_mm": round(ind.forecast_rain, 2),
                "forecast_tmax_c": None if math.isnan(ind.forecast_tmax) else round(ind.forecast_tmax, 1),
            },
            "advice": [format_message(tip, lang) for tip in advice],
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    level_text = t(f"risk_{risk.level}", lang)
    print(f"ClimaScope | {t('location_label', lang)}: {lat:.3f}, {lon:.3f}")
    print(f"{t('risk_level_label', lang)}: {level_text} ({t('risk_score_label', lang)}: {risk.score})")
    for reason in risk.reasons:
        print(f"  - {format_message(reason, lang)}")
    print(
        f"{t('metric_rain', lang)}: {ind.rain_total:.0f} mm | "
        f"{t('metric_dry_spell', lang)}: {ind.dry_spell} {t('days_unit', lang)} | "
        f"{t('metric_heat_days', lang)}: {ind.heat_days} | "
        f"{t('metric_heavy_days', lang)}: {ind.heavy_days}"
    )
    print(f"{t('advice_heading', lang)}:")
    for tip in advice:
        print(f"  * {format_message(tip, lang)}")
    return 0


def main() -> None:
    """Console script entrypoint."""
    raise SystemExit(run_cli())


if __name__ == "__main__":  # pragma: no cover
    main()
