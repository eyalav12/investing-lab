# 0001. Separate user from practice account

Status: Accepted
Date: 2026-11-02

## Context
A person logs in once, but may later want several practice portfolios: an "aggressive" experiment next to a "safe long-term" one, a fresh start after a reset, or a separate account for a competition. Real brokers work the same way: one customer, several accounts.

## Options
1. **One table:** the user row holds cash, and positions point to the user.
2. **Separate tables:** `users` (login, profile, role) and `accounts` (cash, positions, orders, ghost), one user to many accounts.

## Decision
Option 2. Money, positions, orders and the passive ghost belong to an **account**, never directly to a user. The MVP creates exactly one account per user at sign up.

## Why
- Adding several accounts later becomes a feature, not a data migration.
- Clear ownership: "who is this person" (identity) is separate from "where is the money" (trading).
- Matches how real brokers model customers.

## Trade-offs accepted
- One extra table and one extra join in the MVP, when one account per user would be enough.
- Every request must check that the account belongs to the logged-in user (authorization at account level, not just user level).
