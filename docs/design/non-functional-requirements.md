# Non-Functional Requirements

What "scalable and fast" means for Investing Lab, in numbers. The design must meet these, and load tests (k6) prove it; a target we can't measure doesn't count.

Status: draft, 2026-11-02. Numbers can change once we measure.

| Area | Target | How we check |
|---|---|---|
| Users | Designed for 100,000 registered users, 10,000 online at the same time | Generated data + k6 load tests |
| Incoming price updates | 10,000+ per second, without falling behind | Kafka consumer lag stays near zero under load |
| Placing an order | 99% of requests answered in under 100 ms | Latency metrics (p99) |
| Price change to the user's screen | Under 500 ms | Timestamp at ingestion vs at the browser |
| Money correctness | Cash and positions are never wrong: no double spending, no lost or double fills, even under concurrency and crashes | Concurrency tests; the ledger sum always equals the balance |
| Availability | Trading 99.9%; one instance dying loses no data and no orders | Kill a pod during a load test (incident drill) |
| Horizontal scaling | Every service can run more copies without code changes | Scale to 3 copies under load, throughput grows |
| Durability | A committed order or fill is never lost | Database transactions + outbox; restart tests |
| Security | Passwords hashed, every request authenticated, users can only access their own accounts, login attempts rate limited | Tests + `/security-review` |
| Observability | Any slow or failed request can be followed across services | Trace and request IDs in logs and metrics |
