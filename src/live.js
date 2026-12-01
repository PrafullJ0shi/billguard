"use strict";

/**
 * Live Terminal 3 testnet path. Loaded only when a key is present.
 * Official SDK: @terminal3/t3n-sdk, pinned in package.json to the version
 * this entry was built against. Do not print the key.
 */

const { loadT3nKey } = require("./key");

async function connectTestnet() {
  const key = loadT3nKey();
  if (!key) {
    throw new Error("T3N_API_KEY is not set. See docs/KEY.md.");
  }
  const sdk = await import("@terminal3/t3n-sdk");
  const {
    T3nClient,
    setEnvironment,
    loadWasmComponent,
    resolveTrustAnchor,
    eth_get_address,
    metamask_sign,
    createEthAuthInput,
    TenantClient,
    getNodeUrl,
  } = sdk;
  setEnvironment("testnet");
  const wasmComponent = await loadWasmComponent();
  const address = eth_get_address(key);
  const t3n = new T3nClient({
    trustAnchor: await resolveTrustAnchor("testnet"),
    wasmComponent,
    handlers: { EthSign: metamask_sign(address, undefined, key) },
  });
  await t3n.handshake();
  const did = await t3n.authenticate(createEthAuthInput(address));
  const tenantDid = did.value;
  const tenant = new TenantClient({ t3n, baseUrl: getNodeUrl(), tenantDid });
  await tenant.tenant.me();
  return { tenantDid, address, tenant };
}

module.exports = { connectTestnet };
