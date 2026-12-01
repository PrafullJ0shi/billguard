# Method

1. Keep yes/no evaluation in pure functions (`src/logic.js`) so it can be tested without a network.
2. Store a bill record under a DID in a local mock vault when no key is present. Redact the record from every response.
3. When `T3N_API_KEY` is present, `src/live.js` follows the official Quickstart: `setEnvironment("testnet")`, `resolveTrustAnchor("testnet")`, handshake, authenticate, then `TenantClient.tenant.me()`.
4. The public dashboard reads `docs/data/traction.json`. Live unique DIDs and credits stay zero unless a later testnet receipt is added. Local mock events are labelled as local.
