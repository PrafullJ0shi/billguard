#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { LocalVault, tractionReport } = require("./store");
const { keyPresent } = require("./key");

function usage() {
  return `billguard — yes/no checks on a private bill record

Usage:
  node src/agent.js store  --did DID --record record.json
  node src/agent.js check  --did DID --rules rules.json
  node src/agent.js forget --did DID
  node src/agent.js status

Without T3N_API_KEY, commands use a local mock store (not Terminal 3 traction).
With a key, store/check/forget still run the local rules first; then src/live.js
can open a testnet session. See docs/KEY.md.
`;
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i === -1 || !process.argv[i + 1]) return fallback;
  return process.argv[i + 1];
}

async function maybeConnect() {
  if (!keyPresent()) return { live: false };
  const { connectTestnet } = require("./live");
  const session = await connectTestnet();
  return { live: true, tenantDid: session.tenantDid, address: session.address };
}

async function main() {
  const cmd = process.argv[2];
  const vault = new LocalVault();
  if (cmd === "status" || !cmd) {
    const report = tractionReport();
    report.key_present = keyPresent();
    const out = JSON.stringify(report, null, 2);
    process.stdout.write(out + "\n");
    const dest = path.join(__dirname, "..", "docs", "data", "traction.json");
    fs.writeFileSync(dest, out + "\n");
    return 0;
  }
  const did = arg("--did");
  if (cmd === "store") {
    const record = JSON.parse(fs.readFileSync(arg("--record"), "utf8"));
    const result = vault.store(did, record);
    const live = await maybeConnect();
    process.stdout.write(JSON.stringify({ ...result, live: live.live, tenantDid: live.tenantDid || null }) + "\n");
    return 0;
  }
  if (cmd === "check") {
    const rules = JSON.parse(fs.readFileSync(arg("--rules"), "utf8"));
    const result = vault.check(did, rules);
    const live = await maybeConnect();
    process.stdout.write(JSON.stringify({ ...result, live: live.live, tenantDid: live.tenantDid || null }) + "\n");
    return 0;
  }
  if (cmd === "forget") {
    const result = vault.forget(did);
    const live = await maybeConnect();
    process.stdout.write(JSON.stringify({ ...result, live: live.live, tenantDid: live.tenantDid || null }) + "\n");
    return 0;
  }
  process.stderr.write(usage());
  return 1;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    process.stderr.write(String(err.message || err) + "\n");
    process.exit(2);
  }
);
