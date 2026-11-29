# 0002. Two roles: user and admin

Status: Accepted
Date: 2026-11-02

## Context
We need to decide who can do what. Options discussed: plain users only, users plus admins, free vs premium plans, teams.

## Options
1. Users only.
2. **User and admin.**
3. User and admin, plus premium plans and teams.

## Decision
Option 2. Every user sees the same screens with their own data. An admin can also open internal back-office screens (all users, system health, suspicious activity).

## Why
- Role-based access is a real backend requirement and small to build.
- Premium plans and teams add product complexity without teaching much in the MVP.

## Trade-offs accepted
- No paid tier yet. It may return with the AI features (per-plan limits, rate limiting, feature flags), and will need its own ADR.
- No teams. Competitions (later) cover the social side.
