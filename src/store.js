"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { parseRecord, parseRules, evaluate, redactRecord } = require("./logic");

const DEFAULT_DIR = path.join(__dirname, "..", "docs", "data");

function todayIso(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

class LocalVault {
  constructor(dir = DEFAULT_DIR) {
    this.dir = dir;
    this.storePath = path.join(dir, "local-store.json");
    this.logPath = path.join(dir, "local-log.json");
    fs.mkdirSync(dir, { recursive: true });
  }

  _loadStore() {
    if (!fs.existsSync(this.storePath)) return {};
    return JSON.parse(fs.readFileSync(this.storePath, "utf8"));
  }

  _saveStore(data) {
    fs.writeFileSync(this.storePath, JSON.stringify(data, null, 2) + "\n");
  }

  _log(event) {
    const log = fs.existsSync(this.logPath) ? JSON.parse(fs.readFileSync(this.logPath, "utf8")) : [];
    log.push({ ...event, at: new Date().toISOString() });
    fs.writeFileSync(this.logPath, JSON.stringify(log, null, 2) + "\n");
  }

  store(did, input) {
    if (!did || typeof did !== "string") throw new Error("did is required");
    const record = parseRecord(input);
    const data = this._loadStore();
    data[did] = record;
    this._saveStore(data);
    this._log({ op: "store", did, source: "local-mock" });
    return redactRecord();
  }

  check(did, input, today = todayIso()) {
    if (!did || typeof did !== "string") throw new Error("did is required");
    const data = this._loadStore();
    if (!data[did]) throw new Error("no record");
    const rules = parseRules(input);
    const answers = evaluate(data[did], rules, today);
    this._log({ op: "check", did, source: "local-mock", rule_count: Object.keys(answers).length });
    return { answers, all_passed: Object.values(answers).every(Boolean) };
  }

  forget(did) {
    if (!did || typeof did !== "string") throw new Error("did is required");
    const data = this._loadStore();
    const existed = Object.prototype.hasOwnProperty.call(data, did);
    delete data[did];
    this._saveStore(data);
    this._log({ op: "forget", did, source: "local-mock", deleted: existed });
    return { deleted: existed };
  }
}

function tractionReport(dir = DEFAULT_DIR) {
  const logPath = path.join(dir, "local-log.json");
  const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, "utf8")) : [];
  const localDids = new Set(log.filter((e) => e.source === "local-mock" && e.did).map((e) => e.did));
  return {
    fetched_at: new Date().toISOString(),
    live_t3_connected: false,
    live_unique_dids: 0,
    live_credits_consumed: null,
    live_credits_note: "No live Terminal 3 session has been recorded. These figures are not traction.",
    local_mock_events: log.filter((e) => e.source === "local-mock").length,
    local_mock_unique_dids: localDids.size,
    local_mock_note: "Local mock activity is for tests and the demo page only. It does not count as unique DID credit consumption on Terminal 3.",
  };
}

module.exports = { LocalVault, tractionReport, todayIso };
