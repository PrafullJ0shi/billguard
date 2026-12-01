# Where a Terminal 3 developer key goes

billguard can run without a key, using a local mock store. A live testnet session, which official judging needs in order to consume covered T3 credits across unique DIDs, needs a free developer key.

1. Open the official claim page: https://www.terminal3.io/claim-page
2. Sign in with email. Official docs say this is self-serve and issues a key plus test credits instantly, with no approval wait. If the page asks for a card, a deposit, or a paid plan, stop. Do not use production.
3. The key is shown once. Put it in **one** of these places, never in git:
   - `/workspace/secrets/t3n_api_key` — mode 600, one line, no quotes
   - or the environment variable `T3N_API_KEY`
4. Then, in this repository:

       npm install
       export T3N_API_KEY  # if you used the environment
       node src/agent.js status
       node src/agent.js store --did did:mock:demo --record docs/data/sample-record.json

The agent never prints the key. Official docs treat the key as the signer the SDK uses (`eth_get_address` / `EthSign`). Keep it off screenshots and off the public dashboard.

Programme credits consumed during the grant period are covered by Terminal 3, according to the official brief. That is not a reason to switch the SDK to production or to spend personal funds.
