"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parseRecord, parseRules, evaluate } = require("../src/logic");
const { LocalVault, tractionReport } = require("../src/store");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const record = {
  amount_cents: 12500,
  currency: "USD",
  due_on: "2026-12-15",
  status: "unpaid",
  category: "invoice",
};

test("parseRecord accepts a valid bill and rejects a bad amount", () => {
  const parsed = parseRecord(record);
  assert.equal(parsed.amount_cents, 12500);
  assert.throws(() => parseRecord({ ...record, amount_cents: -1 }), /amount_cents/);
  assert.throws(() => parseRecord({ ...record, currency: "usd" }), /currency/);
});

test("evaluate answers yes or no and never returns stored values", () => {
  const rules = parseRules({
    rules: {
      unpaid: true,
      amount_at_least_cents: 10000,
      amount_at_most_cents: 20000,
      due_on_or_before: "2026-12-31",
      category_is: "invoice",
      currency_is: "EUR",
    },
  });
  const answers = evaluate(record, rules, "2026-12-01");
  assert.deepEqual(answers, {
    unpaid: true,
    amount_at_least_cents: true,
    amount_at_most_cents: true,
    due_on_or_before: true,
    category_is: true,
    currency_is: false,
  });
  const dumped = JSON.stringify(answers);
  assert.equal(dumped.includes("12500"), false);
  assert.equal(dumped.includes("2026-12-15"), false);
});

test("local vault stores, checks, forgets, and keeps traction local", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "billguard-"));
  const vault = new LocalVault(dir);
  vault.store("did:mock:alice", record);
  const result = vault.check("did:mock:alice", { rules: { unpaid: true, amount_at_least_cents: 20000 } });
  assert.equal(result.answers.unpaid, true);
  assert.equal(result.answers.amount_at_least_cents, false);
  assert.equal(result.all_passed, false);
  assert.equal(vault.forget("did:mock:alice").deleted, true);
  assert.throws(() => vault.check("did:mock:alice", { rules: { unpaid: true } }), /no record/);
  const report = tractionReport(dir);
  assert.equal(report.live_unique_dids, 0);
  assert.equal(report.live_t3_connected, false);
  assert.equal(report.local_mock_unique_dids, 1);
  assert.match(report.local_mock_note, /does not count/);
});
