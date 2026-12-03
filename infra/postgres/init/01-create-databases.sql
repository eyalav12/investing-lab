-- Runs once, on the first start with an empty volume (Postgres image's /docker-entrypoint-initdb.d).
-- One database per service (ADR 0005). Each service connects only to its own database.

CREATE DATABASE trading;
CREATE DATABASE marketdata;
CREATE DATABASE analytics;

-- Timescale only where time-series data lives: candles and price history, daily snapshots.
\connect marketdata
CREATE EXTENSION IF NOT EXISTS timescaledb;

\connect analytics
CREATE EXTENSION IF NOT EXISTS timescaledb;
