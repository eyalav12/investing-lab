# 0007. Authentication: our own, with Spring Security and JWT

Status: Accepted
Date: 2026-11-02

## Context
Users sign up and log in with email and password. Every request must be authenticated, and users may only access their own accounts. Services must stay stateless to scale horizontally.

## Options
1. **Our own:** Spring Security, hashed passwords, signed JWT tokens.
2. **Keycloak:** an open-source identity server (OAuth2 / OIDC).
3. **A managed provider** (Auth0, Firebase).

## Decision
Option 1. Login lives in the trading service (users module). On login, the user gets a short-lived signed **access token (JWT)** plus a **refresh token**. Every service validates the token itself; the gateway may also reject requests without one.

## Why
- Writing it by hand teaches the fundamentals: password hashing, token signing and validation, expiry, refresh.
- JWT validation needs no shared session store, so services scale horizontally.
- Moving to Keycloak later changes only who issues tokens; services keep validating them the same way.

## Trade-offs accepted
- Security-sensitive code we must get right: strong password hashing (bcrypt / Argon2), rate limited login attempts, token expiry and revocation. `/security-review` on every change here.
- No social login or single sign-on for now.
