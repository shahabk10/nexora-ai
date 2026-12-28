# Nexora AI × AI Connect demo

A small project built with [TensorPass AI Connect](https://github.com/tensorpass/aiconnect): an AI chat for the Nexora AI website that answers on each visitor's own ChatGPT, Claude or Gemini account through AI Wallet. The site pays nothing per answer and holds no provider key.

## What it does
- One script tag (`@tensorpass/aiconnect-elements` from jsDelivr) plus one `<aiconnect-chat>` element adds the chat popup.
- The system prompt scopes answers to Nexora AI services and packages ($79 / $199 / custom) and points visitors to https://nexoraai.team/.

## Run it
1. Get a site key: `npx @tensorpass/aiconnect site-key your-domain` (signs in to TensorPass in your browser), or create one at https://plan.tensorpass.app/sites.
2. Replace `tpk_REPLACE_ME` in `index.html` with your key.
3. Serve the folder over https (or http://localhost) and open it. Connect AI Wallet with your ChatGPT/Claude/Gemini account and ask a question.

## Notes from building it
- The `mcp` attribute is deliberately omitted: without an MCP server behind the address, every question would fail. A next step is a small MCP server exposing Nexora services/pricing so answers read live site data.
- Built by Shahab Ullah Khattak (https://github.com/shahabk10), founder of Nexora AI.
