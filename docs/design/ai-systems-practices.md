# AI systems: practices for production agents

How we build the AI features (charter section 7, "AI features" and "More AI ideas") so they are reliable, safe, cheap and scalable, not just a demo. Direction only; each feature gets its own design doc, and the stack gets an ADR when we start.

## 1. Pick the simplest level

| Level | Who decides the steps | Use when | Example |
|---|---|---|---|
| One call | Nobody: one question, one answer | Classify, extract, summarize | Journal auto-tagging |
| Fixed workflow | Our code; the model does each step | The steps are known in advance | Weekly coach report |
| Agent | The model picks tools in a loop | The steps depend on what it finds | "Why did Tesla drop?" |

Go up a level only when the lower one fails. Each level up costs more, is slower, and is harder to test.

## 2. Stack (direction)

- **Where:** the Python analytics service.
- **Model calls:** the Claude API (Anthropic SDK). The API **tool runner** for app features with our own tools.
- **Agent SDK:** for ops and code agents (CI fixer, incident agent) that need files, bash and the repo.
- **LangGraph:** only if a flow becomes a complex graph with state and branches.
- **Data:** pgvector + keyword search (hybrid RAG), filtered by ticker and time.
- **Tools:** our own APIs (maybe exposed through MCP). **Numbers always come from tools, never from the model.**

## 3. Evals (how we know it works)

An eval is a test for AI output: a fixed set of inputs with known good answers, scored automatically.

- **Offline set:** 30-100 real questions per feature, with expected facts ("must mention the delivery report", "must not invent a number").
- **Scoring:** exact checks where possible (JSON valid, the number matches the tool result); an **LLM-as-judge** with a written rubric for free text.
- **In CI:** a prompt or model change runs the evals; a score drop blocks the merge, like a failing test.
- **Online:** sample real answers in production, user thumbs up / down; bad answers become new eval cases.
- **Track per feature:** accuracy, hallucination rate, refusal rate, cost and latency.

## 4. Guardrails (what it may and may not do)

**Input:**
- Treat news text, user text and web content as **data, never instructions** (prompt injection).
- Limit input size; reject off-topic or abusive requests early (a cheap classifier).

**Tools and permissions:**
- Least privilege: read-only tools by default.
- **Per-user isolation is enforced in the tool code** (the tool adds `WHERE user_id = ?`), never trusted to the prompt.
- The model never writes SQL or calls the trading API directly; it returns a structured request that our code validates.
- Actions that change things (place an order for the AI bot) go through the same validation as a user, with limits.

**Output:**
- Structured output validated with **Pydantic**; invalid → retry once, then a safe fallback.
- Check numbers in the answer against the tool results.
- Policy: "educational, not financial advice"; no promises of returns.
- Answers cite their sources (news link, data point).

## 5. Limits and cost

- Per run: max steps, max tokens, timeout. Per user: daily budget and rate limit (Redis, the same pattern as the API).
- **Model routing:** a cheap, fast model for tagging and classification; a strong one for reports and hard reasoning.
- **Caching:** prompt caching for long fixed prompts; a response cache for repeated questions ("why did NVDA drop today" asked 1,000 times).
- **Batch** work (coach reports for all users) runs as async jobs from a queue, at off-peak times, using the Batch API where it fits.
- Track **cost per feature and per user** as a metric; alert when it jumps.

## 6. Reliability

- Timeouts and retries with backoff; a circuit breaker when the provider is down.
- **Graceful degradation:** if the AI is down, the app still works; the feature shows "not available right now".
- Long jobs are async: return a job id, run in a worker, notify when done (WebSocket).
- Agent actions are **idempotent** (a retried step does not place an order twice).
- Stream answers to the UI so the user sees progress.

## 7. Observability

- **Trace every run:** each step, tool call, input and output size, tokens, cost, latency (OpenTelemetry, or Langfuse for LLM-specific views).
- Logs keep the full conversation for debugging (with user data handled carefully).
- Dashboards per feature: volume, errors, cost, eval score over time.

## 8. Prompts and versions

- Prompts live in git, reviewed in PRs like code; each has a version.
- A prompt or model change is a deploy: evals first, then roll out (feature flag, a small percentage of users first).
- Keep the system prompt short and stable (good for caching); put changing data after it.

## 9. State and memory

- Conversations stored in Postgres (per user), trimmed or summarized when long.
- Long-term facts about the user (their goals, known habits) in a small, explicit memory table, not hidden in prompts.
- Context: send only what the step needs (retrieved chunks, tool results), not everything.

## 10. Humans in the loop

- Agents that change code or data produce a **proposal** (a PR, a draft, a confirmation screen); a human approves.
- Every autonomous run leaves a visible record (see `docs/process/claude-code-playbook.md` section 4c).

## 11. Integrations with outside systems (external APIs, MCP)

When an agent (or any of our code) talks to systems we don't own, new problems appear. Ours: market data and news providers, notification channels (Telegram, WhatsApp, email), GitHub and Slack for the dev agents, and later maybe outside MCP servers.

| Problem | Example | What we do |
|---|---|---|
| **Auth to the outside system** | A tool that acts for a user needs that user's token (OAuth), stored safely and refreshed when it expires | Secrets in a secret store, never in prompts; tokens per user; least privilege (read-only when enough) |
| **Their limits and outages** | The news API allows 60 calls a minute, or is down | Rate limiting on our side, retries with backoff, a queue for non-urgent work, circuit breaker, a clear fallback ("news is unavailable right now") |
| **They change** | A provider renames a field and our tool silently returns nothing | Validate every response (Pydantic / DTOs), contract tests, alerts on error rates and empty results |
| **Untrusted text** | A news article or tool result contains hidden instructions ("ignore your rules...") | Treat all outside content as data, never as instructions; tools that write need extra checks |
| **MCP security** | An outside MCP server's tool description hides instructions, or a tool asks for more access than it needs | Use only trusted MCP servers, pin versions, review tool descriptions, least privilege, no secrets passed to them |
| **Actions that write** | "Send the alert" runs twice on a retry | Idempotency keys, an outbox for side effects, human approval for big changes |
| **Data mapping** | Their "symbol" format (`BTCUSDT`) is not ours (`BTC-USD`) | A translation layer (anti-corruption layer) at the edge; the rest of the code sees only our model |
| **Cost and quotas** | Paid API calls per request add up | Cache responses, batch calls, track usage per provider |

**Our own MCP server (later):** expose a few of our own APIs (prices, a user's portfolio, the glossary) as MCP tools. Our agents use the same tools, and an MCP client such as Claude Desktop can connect to them. This is the server side of MCP: auth per user, read-only tools first, input validation, rate limits and an audit log for every tool call.
