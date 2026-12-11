# 🌍 ClimaScope

[![CI](https://github.com/JuniorB573/ClimaScope/actions/workflows/ci.yml/badge.svg)](https://github.com/JuniorB573/ClimaScope/actions/workflows/ci.yml)
[![Pages](https://github.com/JuniorB573/ClimaScope/actions/workflows/pages.yml/badge.svg)](https://juniorb573.github.io/ClimaScope/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Global climate risk intelligence for smallholder farmers — built for Hackaton 5.0.**

- **Live Web App (GitHub Pages):** [juniorb573.github.io/ClimaScope](https://juniorb573.github.io/ClimaScope/) *(100% static HTML/CSS/JS + Leaflet + Chart.js in `docs/` — zero backend server required)*
- **Lightweight Python Core & CLI:** `climascope --preset parakou_bj --lang fr`

ClimaScope turns open meteorological data from [Open-Meteo](https://open-meteo.com/) (no API key required) into actionable 30-day climate risk indicators, 7-day weather outlooks, and indicative crop-timing guidance on an interactive world map.

---

## Key Features

- **Zero-Backend Web App on GitHub Pages**: Runs directly in the browser via `docs/` using real OpenStreetMap Leaflet tiles, Chart.js, and Open-Meteo's CORS-enabled open APIs.
- **Map Search + Quick Presets**: Search any city or village directly above the map (Open-Meteo Geocoding), click anywhere on the real world map, enter exact WGS84 coordinates, or pick a demo agricultural region.
- **Multilingual + Country Accents & Audio Listen Mode**: Defaults to **English** (`en-US`), supports **19 languages** with **country/regional accents** (e.g. `en-NG`, `en-KE`, `en-IN`, `fr-BJ`, `fr-CI`, `fr-SN`, `es-PE`, `pt-BR`, `ar-MA`, `sw-KE`), RTL layout for Arabic, and a **🔊 Listen** voice readout mode (Web Speech API) for field accessibility.
- **10-Year Local Climate Baseline**: Compares the last 30 days of rainfall against the same calendar window averaged over the past 10 years (with accurate cross-year handling for December–January windows).
- **Transparent Risk Scoring (`Low` / `Medium` / `High`)**: Evaluates rainfall anomaly, longest dry spell, heat-stress days ($\ge 35\text{ °C}$), and heavy-rain days ($\ge 20\text{ mm}$).
- **Bilingual Interface (FR / EN)**: Instant language toggle in both the web app and the CLI.
- **CSV & JSON Export**: Download the 30-day observation + 7-day forecast CSV report from the web app, or emit JSON from the CLI.

---

## Architecture

```text
ClimaScope/
├── docs/                       # Static GitHub Pages web app (HTML/CSS/JS + Leaflet + Chart.js)
├── src/climascope/
│   ├── config.py               # Immutable Settings dataclass & agricultural presets
│   ├── validation.py           # Coordinate bounds, HTTPS URL, and JSON schema checks
│   ├── client.py               # Hardened Open-Meteo HTTP client (retries, timeouts, TLS)
│   ├── indicators.py           # Pure climate indicators, risk scoring, crop advice
│   ├── i18n.py                 # French / English translation catalog
│   └── cli.py                  # Lightweight CLI entrypoint
├── tests/                      # Unit & mocked integration tests (pytest)
└── .github/workflows/
    ├── ci.yml                  # Automated Ruff, Bandit, and Pytest CI pipeline
    └── pages.yml               # Automated GitHub Pages deployment from docs/
```

---

## Quickstart

### Web App (Local Preview or GitHub Pages)

Serve `docs/` locally with Python's built-in static server:

```bash
python -m http.server 8000 --directory docs
```

Then open `http://localhost:8000` in your browser, or visit the deployed GitHub Pages site at `https://juniorb573.github.io/ClimaScope/`.

### Python Core & CLI

```bash
git clone https://github.com/JuniorB573/ClimaScope.git
cd ClimaScope
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Linux / macOS:
source .venv/bin/activate

pip install -e .
climascope --preset parakou_bj --lang en-NG
```

---

## Development, Quality & Testing

Install development tools (`pytest`, `pytest-cov`, `ruff`, `bandit`, `pip-audit`):

```bash
pip install -r requirements-dev.txt
```

Run tests, linting, and security checks:

```bash
# Unit & mocked integration tests
pytest --cov=climascope --cov-report=term-missing

# Static analysis & formatting check
ruff check .
ruff format --check .

# Security static analysis
bandit -c pyproject.toml -r src
```

---

## Security Highlights

- **Strict Input & Coordinate Validation**: Rejects non-finite (`NaN`/`Inf`), boolean, or out-of-range coordinates before any network request is made; normalizes Leaflet antimeridian map wrapping safely.
- **XSS & CSP Protection (GitHub Pages)**: Strict Content Security Policy (`script-src` without `'unsafe-inline'`, `object-src 'none'`) and safe DOM rendering (`textContent` only, no `innerHTML` with dynamic data).
- **HTTPS-Only Endpoints & TLS Verification**: Enforces `https://` API URLs with `verify=True`, bounded timeouts, and exponential-backoff retries on transient HTTP errors.
- **Payload Schema Validation**: Verifies `daily` response structure, array length consistency, record count bounds (`max_daily_records`), and numeric types before processing.
- **Sanitized Errors**: Logs technical diagnostics internally while displaying clean, non-sensitive error messages to end users.

---

## Disclaimer

Crop and planting recommendations provided by ClimaScope are **indicative only** and must be validated with local agronomy experts and extension services before making farming decisions.

## License

Released under the [MIT License](LICENSE).
