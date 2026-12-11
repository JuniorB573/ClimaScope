# Contributing to ClimaScope

Thank you for contributing to ClimaScope!

## Setup

```bash
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\Activate.ps1 on Windows
pip install -r requirements-dev.txt
```

## Before Opening a Pull Request

Ensure all quality, security, and test checks pass locally:

```bash
ruff check .
ruff format --check .
bandit -c pyproject.toml -r src
pytest --cov=climascope --cov-report=term-missing
```

## Code Guidelines

- Keep domain logic pure inside `src/climascope/` and in sync with `docs/app.js`.
- Add unit tests in `tests/` for every new indicator, validation rule, or bug fix.
- Update both English and French entries in `src/climascope/i18n.py` and `docs/app.js` when adding UI text (`tests/test_i18n.py` enforces Python key parity).
