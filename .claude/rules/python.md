---
paths:
  - "**/*.py"
  - "**/pyproject.toml"
---

# Python conventions

- Python 3.13, dependencies and environments with `uv`.
- Type hints everywhere; formatting and linting with `ruff` (the config in `pyproject.toml` wins over this file).
- **Money: `Decimal`, never `float`.** pandas / numpy floats are fine for statistics and charts, never for balances or P&L that gets stored.
- Tests with `pytest`; one test file per module.
