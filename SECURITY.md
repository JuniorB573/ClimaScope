# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

## Security Controls

ClimaScope implements the following defenses across both the GitHub Pages web app (`docs/`) and the Python core (`src/climascope/`):

- **Content Security Policy & DOM Safety (`docs/index.html`, `docs/app.js`)**: Enforces a strict `Content-Security-Policy` restricting `script-src` and `connect-src` to explicit origins, avoids `innerHTML` for dynamic data (using `textContent` and `createElement`), and sanitizes map-click longitude wrapping.
- **Input validation (`src/climascope/validation.py`)**: Enforces finite WGS84 latitude (`-90..90`) and longitude (`-180..180`) bounds, rejects booleans and non-numeric values, and enforces `https://` on external API URLs.
- **Response schema checks (`validate_daily_payload`)**: Validates Open-Meteo JSON payloads, array length parity, value types, and upper record bounds before constructing DataFrames.
- **Transport & resilience (`src/climascope/client.py`)**: Uses a bounded `requests.Session` with explicit TLS verification (`verify=True`), timeouts, and `GET`-only retry policies.
- **Error sanitization**: Wraps external request and parsing failures in `WeatherDataError` (or clean UI error banners) so internal URLs or stack traces are never exposed to end users.

## Reporting a Vulnerability

If you discover a security issue in ClimaScope, please do **not** open a public GitHub issue with exploit details. Instead, contact the repository maintainers privately with a description of the issue and steps to reproduce it.
