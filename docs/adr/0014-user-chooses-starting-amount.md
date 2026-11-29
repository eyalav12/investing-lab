# 0014. The user chooses the starting amount

Status: Accepted
Date: 2026-11-16

## Context
At sign up, every practice account got a fixed $100,000 (USR-3). The app's core question is "is being active worth it for me?". A huge amount that has nothing to do with the user's real savings makes people careless ("it's not my kind of money"), so the answer is less honest.

## Options
1. A fixed $100,000 for everyone.
2. **The user chooses the starting amount at sign up.**
3. The user chooses the amount, plus monthly deposits, from the MVP.

## Decision
Option 2 in the MVP. At sign up, the user enters a starting amount: whole dollars, from $1,000 to $1,000,000, with $10,000 filled in by default. Below $1,000 the $1 fee per trade eats too much; the maximum only blocks silly numbers; $10,000 is close to a normal person's real savings. That amount is the first deposit, and the passive ghost buys SPY with the same amount.
Monthly deposits ("add $500 every month") come later, as an extension.

## Why
- Money close to the user's real savings makes their behavior, and the "should I be active?" verdict, more realistic.
- It is small to build: one input with validation; the deposit is created as before.
- Deposits are already a concept (the ghost buys on deposit dates), so monthly deposits can be added later without a model change.

## Trade-offs accepted
- Results are harder to compare between users (for example, on leaderboards). Competitions must rank by return (%), not by profit in dollars.
- One more input and validation rule at sign up.
- No monthly deposits in the MVP: real saving habits are not simulated yet.
