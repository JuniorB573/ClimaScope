"""Tests for bilingual translation completeness and formatting."""

from __future__ import annotations

from climascope.i18n import TRANSLATIONS, format_message, t
from climascope.indicators import MessageItem


def test_french_and_english_have_identical_keys() -> None:
    en_keys = set(TRANSLATIONS["en"].keys())
    fr_keys = set(TRANSLATIONS["fr"].keys())
    assert en_keys == fr_keys


def test_format_message_renders_placeholders() -> None:
    item = MessageItem("dry_spell_long", (("days", 16),))
    assert "16" in format_message(item, lang="en")
    assert "16" in format_message(item, lang="fr")


def test_forecast_summary_formats_cleanly() -> None:
    rendered = t("forecast_summary", lang="fr", rain=42.4, tmax="31 °C")
    assert "42 mm" in rendered
    assert "31 °C" in rendered
