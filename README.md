<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="billguard: a private bill-check agent on Terminal 3" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1F3A44"></a>
  <img alt="Node.js 18+" src="https://img.shields.io/badge/node-18%2B-1F3A44">
  <img alt="Terminal 3 ADK" src="https://img.shields.io/badge/Terminal%203-ADK-1F3A44">
  <img alt="Tests: 3 passed" src="https://img.shields.io/badge/node%20--test-3%20passed-1F3A44">
  <a href="docs/data/traction.json"><img alt="Live DIDs: 0" src="https://img.shields.io/badge/live%20DIDs-0-1F3A44"></a>
</p>

# billguard: a privacy-preserving bill check agent with decentralized identity on Terminal 3

**billguard** is a Node.js AI agent that keeps a bill record private under a decentralized
identifier (DID) and answers only yes/no questions about it: is it unpaid, is it at least this
amount, is it due by this date. It never returns the amount or the due date. It is built against
the [Terminal 3 Agent Developer Kit](https://docs.terminal3.io/developers/adk/overview/what-is-adk)
and runs on a local mock store when no Terminal 3 key is present.

**Live demo:** [prafullj0shi.github.io/billguard](https://prafullj0shi.github.io/billguard/)

![The billguard page: yes/no answers about a stored bill](docs/assets/demo.png)

## What it does

- `store` saves a bill record (amount, currency, due date, status, category) under a DID.
- `check` evaluates rules such as `unpaid`, `amount_at_least_cents`, `due_on_or_before` and
  `category_is`, and returns only `true` or `false` for each, plus `all_passed`.
- `status` reports whether a live Terminal 3 session exists and how many DIDs and credits were
  used. Mock activity is reported separately and never counted as live use.
- With a Terminal 3 testnet key, `src/live.js` connects through the official SDK
  (`@terminal3/t3n-sdk` 5.44.1).

## Why it matters

Lenders, landlords and expense tools often need to know a fact about a bill, not the bill
itself. Answering only yes/no questions reduces what is shared, and tying the record to a DID
keeps it with its owner.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- `npm test` reports **3 passed, 0 failed** (pure rule logic, no network).
- The sample record (12,500 cents, unpaid, due 15 December 2026) passes all four sample rules.
- **No live Terminal 3 testnet session has been recorded.** Live unique DIDs are 0 and live
  credits are not recorded ([docs/data/traction.json](docs/data/traction.json)).

## Quick start (Windows)

You need [Node.js 18+](https://nodejs.org) and [Git](https://git-scm.com). In PowerShell:

```powershell
git clone https://github.com/PrafullJ0shi/billguard
cd billguard
node src/agent.js store --did did:mock:demo --record docs/data/sample-record.json
node src/agent.js check --did did:mock:demo --rules docs/data/sample-rules.json
npm start
```

Open http://localhost:8026 for the page. The mock path needs no `npm install`; run it only for
the live Terminal 3 SDK. The same commands work on macOS and Linux.

## Usage

```powershell
node src/agent.js check --did did:mock:demo --rules docs/data/sample-rules.json
```

Output:

```json
{"answers":{"unpaid":true,"amount_at_least_cents":true,"due_on_or_before":true,"category_is":true},"all_passed":true,"live":false,"tenantDid":null}
```

A rules file looks like this:

```json
{ "rules": { "unpaid": true, "amount_at_least_cents": 10000,
             "due_on_or_before": "2026-12-31", "category_is": "invoice" } }
```

For the live testnet, get a free developer key from the
[Terminal 3 claim page](https://www.terminal3.io/claim-page), then:

```powershell
npm install
$env:T3N_API_KEY = "your-key"
node src/agent.js status
```

See [docs/KEY.md](docs/KEY.md). The key is read from the environment and never printed.

## How it works

```mermaid
flowchart LR
  O["Bill owner"] -->|"store (DID)"| V["Store<br/>mock vault or Terminal 3"]
  A["Asking party"] -->|"rules"| L["logic.js<br/>yes/no evaluation"]
  V --> L
  L -->|"true / false only"| A
```

The rule evaluation lives in pure functions in `src/logic.js`, so it is tested without a
network. Every response is built from the answers only; the record is redacted. Details:
[docs/METHOD.md](docs/METHOD.md).

## Tests

```powershell
npm test
```

Result on 1 December 2026: 3 passed, 0 failed.

## Project structure

```text
src/agent.js     CLI: store, check, status
src/logic.js     yes/no rule evaluation
src/store.js     local mock vault
src/live.js      Terminal 3 testnet connection
src/key.js       key loading
docs/            web page and dashboard, sample record and rules, method, results
tests/           Node test runner suite
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Key setup](docs/KEY.md) · [Changelog](CHANGELOG.md) · [Design notes](DESIGN.md)

## Roadmap

- With a free testnet key, store one bill under a `did:t3n:` identity, run checks from separate
  test DIDs, and add a redacted receipt to `docs/data/traction.json`.
- More rule types, such as a currency check and an amount range.

## Limits

- No live Terminal 3 session yet; everything shown runs on the local mock store.
- The mock store keeps records in a local file and is not private storage.
- Yes/no answers can still leak information if someone asks many threshold questions; there is
  no rate limit yet.

## Credits

Built against the Terminal 3 Agent Developer Kit. Fonts: Gabarito and Atkinson Hyperlegible (SIL
Open Font License). This project was built with AI-assisted coding. Every figure in this README
comes from a script in this repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
