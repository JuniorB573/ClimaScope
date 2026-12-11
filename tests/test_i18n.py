"""Tests for multilingual translation completeness, locales, and formatting."""

from __future__ import annotations

from climascope.i18n import (
    DEFAULT_LANGUAGE,
    LANGUAGE_LOCALES,
    TRANSLATIONS,
    format_message,
    resolve_language,
    t,
)
from climascope.indicators import MessageItem


def test_all_languages_have_identical_keys() -> None:
    expected_keys = set(TRANSLATIONS[DEFAULT_LANGUAGE].keys())
    for lang_code, catalog in TRANSLATIONS.items():
        assert set(catalog.keys()) == expected_keys, f"Key mismatch in language '{lang_code}'"


def test_resolve_language_handles_regional_locales_and_fallback() -> None:
    assert resolve_language("fr-BJ") == "fr"
    assert resolve_language("en-NG") == "en"
    assert resolve_language("es-PE") == "es"
    assert resolve_language("pt-BR") == "pt"
    assert resolve_language("ar-MA") == "ar"
    assert resolve_language("sw-KE") == "sw"
    assert resolve_language("unknown-XX") == "en"
    assert resolve_language(None) == "en"
    assert "en-US" in LANGUAGE_LOCALES["en"]
    assert "fr-BJ" in LANGUAGE_LOCALES["fr"]


def test_format_message_renders_placeholders() -> None:
    item = MessageItem("dry_spell_long", (("days", 16),))
    assert "16" in format_message(item, lang="en-US")
    assert "16" in format_message(item, lang="fr-BJ")
    assert "16" in format_message(item, lang="es-PE")
    assert t("location_label", lang="sw-KE") == "Eneo"
