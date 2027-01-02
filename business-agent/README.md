# Nexora Business Agent

A working AI business agent for small businesses — shops, salons, clinics, restaurants, online sellers and small offices. It drafts customer replies, searches business documents, watches stock, reads feedback and prepares the owner's evening report. **Nothing is ever sent without the owner's approval.**

**Live test:** https://nexoraai.team/demos/business-agent/

## What's new in v2
- **Ask the Agent** — chat in English/Roman Urdu: sales, profit, low stock, pending orders, feedback, report, reminders, prices
- **Orders** — add orders, Pending → Packed → Delivered, sales + 7-day chart update live
- **Customers (CRM)** — VIP marking, search, spending history, one-tap follow-up drafts
- **Money book** — income/expense entries and daily profit
- **Smarter drafts** — email intent detection (delivery/price/refund/complaint), WhatsApp language choice + quick templates
- **Stock** — search, +/- quantity, prices, stock value, reorder suggestions
- **Feedback** — happiness score and filters; **Invoice** — discount, WhatsApp copy, print
- **Settings + backup** — business name in every draft, export/import/reset, mobile bottom navigation, 1-minute demo button

## What works today
- **Email reply drafts** — tone selectable, editable, queued for approval
- **WhatsApp reply drafts** — uses real price/stock facts
- **Document search** — price lists, invoices, warranty and policy documents
- **Stock watch** — low-stock alerts with reorder levels
- **Customer feedback** — positive / negative / neutral marking with reply drafts
- **Social post captions** with post-time reminders
- **Meeting notes** summary and action items
- **Calendar reminders** and an **invoice maker** (quantity, price, tax, download)
- **Evening report** — sales, orders, low stock, negative feedback, pending approvals
- **Approval queue** — every email, WhatsApp reply, post and report waits for owner approval; approved items move to the Sent log

## Architecture (scalable by design)
```
public/index.html     Dashboard (mobile-friendly, works offline, data on device)
src/agent.js          Core agent logic — pure functions, fully unit-tested
src/connectors.js     Gmail / Drive / WhatsApp connector layer (env-credential based)
src/server.js         Zero-dependency Node API server (npm start)
tests/agent.test.js   Unit tests (npm test)
docs/                 Architecture and scaling notes
```
The dashboard runs standalone in the browser. The API server exposes the same agent logic over HTTP (`/api/email/draft`, `/api/whatsapp/draft`, `/api/drive/search`, `/api/stock`, `/api/feedback`, `/api/report`, `/api/approvals`) so it can scale to multi-user hosting with a database and real connectors.

## Honest status
Gmail, Google Drive and WhatsApp are **not connected** in the public demo — drafts, search and sending are simulated on the device so anyone can try the full flow safely, and the dashboard says so. Sales figures shown are labelled sample data. A paid live setup connects the business's own Gmail, Drive and WhatsApp Business accounts, real stock/sales data, automatic evening reports and owner notifications. Connector credentials are supplied by the business owner via environment variables (`GMAIL_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_ID`, `WHATSAPP_TOKEN`) and are never stored in this repo.

## Run locally
```bash
npm test     # unit tests
npm start    # dashboard + API on http://localhost:8080
```

Built by Shahab Ullah Khattak, Founder of Nexora AI · © 2026 Nexora AI — https://nexoraai.team/
