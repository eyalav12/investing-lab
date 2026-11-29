# 0010. Observability: start with OpenTelemetry and Prometheus

Status: Accepted
Date: 2026-11-02

## Context
We need to know whether the system is healthy and fast, and to find why a request was slow or failed, across several services. Four jobs: metrics (numbers over time), logs (what happened), traces (one request's path across services with timings), dashboards and alerts.

## Options
1. **Open-source stack:** OpenTelemetry to emit data; Prometheus (metrics), Loki (logs), Tempo (traces), Grafana (dashboards, alerts).
2. **ELK** (Elasticsearch, Logstash, Kibana): strong for logs, heavier to run.
3. **A paid platform** (Datadog, New Relic): easiest, costs money.

## Decision
Option 1, introduced step by step:
- **Start:** OpenTelemetry instrumentation (Spring: Actuator + Micrometer), **Prometheus** for metrics, structured JSON logs with a trace / request ID.
- **Next:** Grafana for dashboards and alerts.
- **Later:** Loki for central logs, Tempo for traces.

## Why
- Free, widely used, and OpenTelemetry is vendor-neutral: changing the backend later doesn't change the code.
- Starting small keeps the first weeks focused on features.

## Trade-offs accepted
- Running these tools ourselves costs memory and setup time.
- Until Loki and Tempo arrive, following one request across services means searching logs by request ID by hand.
