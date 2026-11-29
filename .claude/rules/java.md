---
paths:
  - "**/*.java"
---

# Java conventions

- Java 25. Prefer records for DTOs, events and value objects; fields `final` where possible.
- **Money and quantities: `BigDecimal` only**, with an explicit scale and `RoundingMode` when dividing. Never `double` / `float`. Prefer small value types (e.g. `Money`, `Quantity`) over raw `BigDecimal` in the domain.
- Time: `java.time` only, `Instant` in UTC for timestamps. Never `Date`.
- Never return `null` from public methods; use `Optional` as a return type only (not for fields or parameters).
- Exceptions: specific domain exceptions (e.g. `InsufficientCashException`), never catch-and-ignore. Don't use exceptions for normal control flow.
- Logging: SLF4J with parameters (`log.info("Order {} filled", id)`), never `System.out`. No passwords, tokens or personal data in logs.
- Package by module, not by layer: `orders/`, `ledger/`, `accounts/`. Internals in an `internal` subpackage; other modules use only the module's public API (ADR 0012).
- Concurrency: prefer immutable data; when locking, always lock in the same order to avoid deadlocks. Any shared mutable state needs a comment saying what protects it.
