# 0006. Communication: REST, WebSocket and Kafka

Status: Accepted
Date: 2026-11-02

## Context
Browsers need request/response and live updates. Services need to share price updates at high volume and react to each other's events without being tightly coupled.

## Options (between services)
1. **Direct REST calls everywhere.** Simple; but a slow or down service blocks the caller, and there is no history.
2. **RabbitMQ.** A queue: a message is deleted once read. Simple, but no replay, and weaker at very high volume.
3. **Kafka.** A log: messages are kept for a retention period whatever reads them; each reader tracks its own position and can rewind.

## Decision
- **Browser → backend:** REST, documented with OpenAPI.
- **Live updates to the browser:** WebSocket, via the realtime service.
- **Between services:** events on **Kafka** by default; direct REST only when an immediate answer is needed.
- Topics to start: `market.ticks` (key: symbol), `trading.order-events` (key: account id). Per-key ordering is guaranteed.
- **Outbox pattern** in trading: the event is written to an outbox table in the same transaction as the change, then published. No "saved but event lost".
- **Idempotent consumers:** every consumer handles the same event arriving twice.
- Event format: versioned JSON to start; Avro / Protobuf with a schema registry may come in a later ADR.
- **Kafka Streams** is a candidate for building minute candles from ticks in market data.

## Why
- Price updates are a high-volume stream with many readers: Kafka's sweet spot.
- Replay lets us rebuild analytics after a bug fix, or feed a new service from history.
- Loose coupling: if analytics is down, trading keeps working and analytics catches up.
- Industry standard, common in interviews.

## Trade-offs accepted
- Kafka is heavy to run (memory, configuration).
- Messages can arrive twice; every consumer must be idempotent.
- Eventual consistency: other services may be a moment behind trading.
- Harder debugging ("where did my event go?"); traces and consumer lag metrics are required.
