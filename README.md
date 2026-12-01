# billguard

A private bill-check agent built against the [Terminal 3 Agent Developer Kit](https://docs.terminal3.io/developers/adk/overview/what-is-adk). Store a short bill record. Ask only yes/no questions. The agent never returns the amount or the due date.

This is the entry for the [Terminal 3 Build+Scale Agent Micro Grant](https://dorahacks.io/hackathon/t3-build-scale-grant).

![billguard](docs/assets/banner-light.png)

**Demo:** https://prafullj0shi.github.io/billguard/

## How to run

```bash
npm test
node src/agent.js store --did did:mock:demo --record docs/data/sample-record.json
node src/agent.js check --did did:mock:demo --rules docs/data/sample-rules.json
node src/agent.js status
npm start   # public page on http://localhost:8026
```

`npm test` reports 3 passed, 0 failed.

Without a key, those commands use a local mock store. That activity is labelled local and is not Terminal 3 traction.

## Live testnet (optional, key-gated)

Official credits during the grant period are covered by Terminal 3, once you have a free developer key from [the claim page](https://www.terminal3.io/claim-page). Put the key at `/workspace/secrets/t3n_api_key` or in `T3N_API_KEY`. See [docs/KEY.md](docs/KEY.md). If the page asks for a card or a deposit, stop. This project will not call production or spend personal funds.

The live helper (`src/live.js`) follows the official Quickstart on testnet, using `@terminal3/t3n-sdk@5.44.1`.

## Traction gap

Official judging is about **80% traction** (credits consumed across unique DIDs, plus a dashboard or other proof) and **20% visibility**. The dashboard on the demo page reports live unique DIDs as **0** and live credits as not recorded, because no testnet session has been run yet. Local mock events are shown separately and are not claimed as traction.

Visibility is not something this repository can invent. Follow [@terminal3io](https://x.com/terminal3io) and join the [developer Telegram](https://t.me/terminal3developer). The bot will not post on X. If a public demo post is made, tag `@terminal3io`.

This project was built with AI-assisted coding. Official rules allow AI assistance if the work actually runs and can show user adoption. Every figure in this README comes from a script in the repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
