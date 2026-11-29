# 0008. Gateway: Kubernetes Gateway API with Envoy Gateway

Status: Accepted
Date: 2026-11-02

## Context
Clients need one front door instead of knowing every service. The front door handles routing (`/api/orders` → trading, `/ws` → realtime), HTTPS, rejecting requests without a token, rate limiting and request IDs. Inside Kubernetes, each service's copies are load balanced by the Kubernetes Service; the gateway routes to it.

## Options
1. **Spring Cloud Gateway:** a Java service we run. Common in Java shops, less so elsewhere.
2. **Kubernetes Ingress** (e.g. NGINX ingress controller): widely used, but the older API.
3. **Kubernetes Gateway API** (the newer standard) with an implementation such as **Envoy Gateway**.
4. A cloud provider's gateway.

## Decision
Option 3 once we run on Kubernetes. Locally with docker compose: a simple NGINX container for routing.

**Who does what (gateway vs services), as most companies split it:**

| Concern | Gateway (configuration) | Services (our code, written by hand) |
|---|---|---|
| Login, password hashing, issuing tokens | No | **Yes** (trading, users module, ADR 0007) |
| "Is this token valid?" | Yes, a cheap early reject | **Yes, again** (Spring Security filter; never trust the network) |
| "May this user access account 42?" (authorization) | No, it doesn't know who owns what | **Yes**, only the service knows |
| Rate limiting, coarse (requests per second per IP / user, abuse protection) | Yes | No |
| Rate limiting, business rules (5 login attempts per 15 min per email, N orders per second per account) | No | **Yes**, with Redis (token bucket / sliding window) |

## Why
- Platform-level gateways (Envoy, NGINX, cloud gateways) are what most companies use; the Gateway API is the current Kubernetes direction.
- Builds on existing Kubernetes knowledge.
- Routing, rate limiting and token checks become configuration, not code.

## Trade-offs accepted
- Two setups (NGINX locally, Envoy Gateway on Kubernetes) until local development moves to Kubernetes too.
- Gateway configuration is YAML, less flexible than code for unusual logic.
- Services still validate tokens themselves (defense in depth), so the check exists twice.
