# Architecture & scaling

## Today
- Static dashboard (public/index.html) — zero hosting cost, works on any phone, data in localStorage.
- Node API (src/server.js) — same agent logic server-side, in-memory state, zero dependencies.

## Scale path (paid live setup)
1. **Auth & tenancy** — one account per business; owner + staff roles; approval rights owner-only.
2. **Database** — Postgres for stock, feedback, approvals, documents metadata; object storage for files.
3. **Connectors** — Gmail API (read inbox, draft/send after approval), Google Drive API (document search), WhatsApp Business Cloud API (inbound webhooks, approved replies).
4. **Agent brain** — swap template drafts for an LLM call behind src/agent.js function signatures; keep the approval queue as the hard gate before any send.
5. **Jobs** — scheduled evening report, low-stock watcher, post-time reminders via a queue worker.
6. **Hosting** — container on any cloud; stateless API scales horizontally; dashboard stays on CDN.

## Safety rules (never removed)
- No outbound message without owner approval.
- Connector credentials only via environment/secret manager, never in repo or chat.
- If a connector is not connected, the agent says so — it never pretends to send.
