# billguard — design

## What it is

billguard is a private bill-check agent for the Terminal 3 Developer Platform. A user stores a short bill record (amount, currency, due date, paid or unpaid, category). The agent may only ask yes/no questions about that record. It never returns the amount, the due date, or any other stored value.

This is the entry for the Terminal 3 Build+Scale Agent Micro Grant. Official judging is about 80% traction (credits consumed across unique DIDs, plus a dashboard or other proof) and 20% visibility. This repository includes a dashboard. It does not invent live unique DIDs or credit consumption.

## Colour and type

- Paper `#F6F2EA`, ink `#1A1916`, muted `#5E5A52`, line `#D9D3C7`.
- One accent: `#1F3A44`, with a darker companion `#8FB4BE` on the dark banner only.
- Display: Gabarito. Body: Atkinson Hyperlegible. IBM Plex Mono only for commands.
- No gradients, no glows, no emoji.

## Honesty

- The yes/no rules are unit-tested without a network. A local mock store is used when no `T3N_API_KEY` is present.
- A live testnet session needs a free developer key from the official claim page, stored at `/workspace/secrets/t3n_api_key` or in `T3N_API_KEY`. If that page asks for a card, a deposit, or a paid plan, stop. Do not use production, and do not spend personal funds.
- The traction figures on the public page are live-zero unless a later testnet receipt is added. Local mock asks are labelled as local and are not traction.
