"""Tests for the lightweight ClimaScope CLI."""

from __future__ import annotations

import json
from unittest.mock import MagicMock

import pandas as pd

from climascope.cli import run_cli
from climascope.client import WeatherDataError


def test_cli_json_output_with_preset(sample_weather_df: pd.DataFrame, capsys: object) -> None:
    client = MagicMock()
    client.fetch_recent.return_value = sample_weather_df
    client.fetch_normal_rain.return_value = 120.0

    code = run_cli(["--preset", "parakou_bj", "--lang", "en", "--json"], client=client)
    assert code == 0

    captured = capsys.readouterr()
    data = json.loads(captured.out)
    assert data["location"] == {"lat": 9.337, "lon": 2.63}
    assert data["risk"]["level"] in {"Low", "Medium", "High"}
    assert "indicators" in data
    assert len(data["advice"]) >= 2


def test_cli_missing_coordinates_returns_error(capsys: object) -> None:
    code = run_cli(["--lang", "fr"])
    assert code == 1
    captured = capsys.readouterr()
    assert "Error:" in captured.err


def test_cli_text_output_french(sample_weather_df: pd.DataFrame, capsys: object) -> None:
    client = MagicMock()
    client.fetch_recent.return_value = sample_weather_df
    client.fetch_normal_rain.return_value = 120.0

    code = run_cli(["--lat", "9.337", "--lon", "2.630", "--lang", "fr-BJ"], client=client)
    assert code == 0
    captured = capsys.readouterr()
    assert "ClimaScope |" in captured.out
    assert "Niveau de risque" in captured.out


def test_cli_defaults_to_english(sample_weather_df: pd.DataFrame, capsys: object) -> None:
    client = MagicMock()
    client.fetch_recent.return_value = sample_weather_df
    client.fetch_normal_rain.return_value = 120.0

    code = run_cli(["--preset", "parakou_bj"], client=client)
    assert code == 0
    captured = capsys.readouterr()
    assert "Risk level:" in captured.out


def test_cli_handles_weather_data_error(capsys: object) -> None:
    client = MagicMock()
    client.fetch_recent.side_effect = WeatherDataError("Service unavailable")

    code = run_cli(["--lat", "9.3", "--lon", "2.6"], client=client)
    assert code == 1
    captured = capsys.readouterr()
    assert "Service unavailable" in captured.err


def test_cli_main_entrypoint(monkeypatch: object, sample_weather_df: pd.DataFrame) -> None:
    import sys

    import pytest

    from climascope import cli

    fake_client = MagicMock()
    fake_client.fetch_recent.return_value = sample_weather_df
    fake_client.fetch_normal_rain.return_value = 100.0
    monkeypatch.setattr(cli, "OpenMeteoClient", lambda settings=None: fake_client)
    monkeypatch.setattr(sys, "argv", ["climascope", "--preset", "parakou_bj", "--json"])

    with pytest.raises(SystemExit) as exc_info:
        cli.main()
    assert exc_info.value.code == 0
