# High-Level Architecture

Status: draft, 2026-11-02. Decisions behind it: ADRs 0003-0012. Targets: `non-functional-requirements.md`.

## The services

| Service | Language | Its one job | Owns |
|---|---|---|---|
| **Market data** | Java | Connects to Binance, Coinbase and Alpaca, receives live prices, publishes them, builds candles | TimescaleDB (candles), Redis (latest quotes) |
| **Trading** | Java | The heart: users, login, accounts, orders, fills, ledger, portfolio. Modules inside (a modular monolith) | Postgres (trading database) |
| **Realtime** | Java | Holds open WebSocket connections to browsers and pushes updates | Nothing permanent |
| **Analytics** | Python | Passive ghost, stats; later backtests and AI | Its own Postgres / Timescale database |

Plus: the **frontend** (Next.js) and the **gateway** (the front door: routing, HTTPS, token check, rate limits).

**Kafka** connects the services: a service publishes an event, and whoever cares reads it. Services never read each other's databases.

```
                    Browser
                       │
                    Gateway
            ┌──────────┴──────────┐
            ▼                     ▼
         Trading               Realtime
            │                     ▲
   Postgres │                     │
            ▼                     │
  ════════════════ Kafka ═══════════════════
            ▲                     │
            │                     ▼
       Market data            Analytics
   (Timescale, Redis)
            ▲
   Binance / Coinbase / Alpaca
```

## Main flows

**1. Prices flowing (all the time)**
1. Market data receives a price update from a provider.
2. It writes the latest quote to Redis (overwriting the old one) and publishes the update to Kafka (`market.ticks`).
3. Trading reads it (to check waiting limit/stop orders). Realtime reads it (to push to browsers watching that symbol). Market data itself aggregates updates into minute candles in TimescaleDB.

**2. Market order ("buy 10 AAPL now")**
1. Browser → gateway (checks the token) → trading.
2. Trading reads the current ask from Redis and validates (cash, instrument, market open, price not stale).
3. In **one database transaction**: save the order, the fill, the ledger rows (cost + fee), the updated position, and an "order filled" event in the outbox table.
4. The outbox publisher sends the event to Kafka (`trading.order-events`).
5. Realtime pushes "filled" to the browser; analytics updates stats and the ghost comparison.

**3. Limit order waiting, then filling**
1. Placing: saved in Postgres as waiting, cash reserved, and added to trading's in-memory book (sorted by price per symbol).
2. Each price update from Kafka: trading checks the in-memory book for that symbol. If the price is good enough, it fills (each fill = one transaction, as in flow 2).
3. After a restart, the in-memory book is rebuilt from Postgres (Postgres is the truth).

## Reads vs writes (ADR 0013)

The system is read-heavy (about 100 reads per trade). Writes go to trading's tables, which are built for correctness. Heavy reads are served from places built for speed: precomputed stats and ghost tables in analytics (updated from Kafka events), and live prices from Redis pushed over WebSocket. Simple reads (positions, orders) use trading's tables directly.

## Who stores what

| Data | Store | Notes |
|---|---|---|
| Users, accounts, orders, fills, ledger, positions | Postgres (trading) | Exact, transactional |
| Latest quote per symbol | Redis | Temporary; refilled by the next update within milliseconds |
| Waiting orders for matching | Trading's memory | A fast copy; Postgres is the truth |
| Candles and price history | TimescaleDB (market data) | Large, time ranges |
| Events between services | Kafka | Kept for a retention period, can be replayed |
| Ghost and stats | Analytics' own database | Built from Kafka events |

## Webhooks: receiving and sending (added 2026-11-18)

A webhook is an HTTP call that a system makes to a URL when something happens ("this just happened, here are the details"). The system where the event happens is the **sender**; whoever wants to know owns the URL and is the **receiver**. We play both roles.

**Where we receive**
- **An ops-agent service** (with the dev and ops agents, AGT epic): Alertmanager alerts (AGT-4), and button clicks from Telegram or Slack ("Approve", "Roll back", AGT-3). It checks the call, then starts a Claude agent or calls the right API (merge a PR, start the rollback pipeline).
- Later, if a provider offers it: market data or news events pushed to us instead of polled.
- GitHub events need no service of ours: GitHub Actions receives them and runs the job itself.

**Where we send**
- Messages to Slack or Telegram (nightly report AGT-8, notifications in charter item 5).
- Later, maybe as a product feature: user webhooks ("call my URL when my order fills"), the way GitHub and Stripe offer webhooks to their users.

**Receiving: the rules**
- Verify every call (a shared secret or signature), so nobody can fake an alert or a click.
- Answer fast (`200 OK`) and do the work in the background (a queue or a job), so the sender does not time out.
- Expect duplicates: senders retry when unsure. Store each event ID and ignore one already handled (idempotency).
- Validate the payload; log every call (without secrets).

**Sending: the rules**
- Never send from inside the main transaction: write the event to the outbox, a separate sender delivers it (ADR 0006).
- Retry with backoff when the receiver is down; give up after a limit and record it (a dead-letter list).
- Sign each message so the receiver can trust it; include an event ID so the receiver can drop duplicates.
- Keep a delivery log (sent, failed, retried), and timeouts on every call.
