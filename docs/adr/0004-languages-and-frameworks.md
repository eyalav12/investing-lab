# 0004. Languages and frameworks

Status: Accepted
Date: 2026-11-02

## Context
Core services need correctness and concurrency; analytics and AI need data and math libraries; the frontend is not the focus.

## Options
1. Everything in Java.
2. Everything in Python.
3. **Java for the core, Python for data and AI, TypeScript for the frontend.**
4. Go for core services.

## Decision
- **Java 25 (LTS) + Spring Boot 4** for market data, trading and realtime (confirm the latest stable versions at setup). **Maven** multi-module build.
- **Python + FastAPI** for analytics, with pandas / numpy; `uv` for packages.
- **Next.js + TypeScript** for the frontend; TradingView Lightweight Charts for candles.

## Why
- Java + Spring: existing knowledge allows depth; the fintech standard; strong typing; virtual threads simplify concurrent code.
- Python: backtests, statistics and AI libraries live there; a backtest is a few lines with pandas.
- Mixing languages that talk through APIs and Kafka is how real companies work.
- Java 25 over 21 (added 2026-11-27): the newest LTS, so longer support and no early upgrade. Virtual threads no longer get stuck inside `synchronized` (fixed in Java 24), which matters for our concurrency code. Scoped values are final, for passing the request ID. Cost: a few tools may support 25 later than 21.

## Trade-offs accepted
- Two backend toolchains, two CI paths, two sets of conventions.
- Shared contracts (event formats) must be kept in sync across languages.
- Go stays an option for market data only if load tests show Java is the bottleneck.
