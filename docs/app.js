"use strict";

function isIsoDate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}

function evaluate(record, rules) {
  const answers = {};
  for (const [name, raw] of Object.entries(rules)) {
    if (name === "unpaid") answers.unpaid = record.status === "unpaid";
    else if (name === "paid") answers.paid = record.status === "paid";
    else if (name === "due_on_or_before") answers.due_on_or_before = record.due_on <= raw;
    else if (name === "due_on_or_after") answers.due_on_or_after = record.due_on >= raw;
    else if (name === "amount_at_least_cents") answers.amount_at_least_cents = record.amount_cents >= raw;
    else if (name === "amount_at_most_cents") answers.amount_at_most_cents = record.amount_cents <= raw;
    else if (name === "currency_is") answers.currency_is = record.currency === raw;
    else if (name === "category_is") answers.category_is = record.category === raw;
  }
  return answers;
}

const form = document.getElementById("form");
const out = document.getElementById("out");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const record = {
    amount_cents: Number(data.get("amount_cents")),
    currency: String(data.get("currency") || "").toUpperCase(),
    due_on: String(data.get("due_on")),
    status: String(data.get("status")),
    category: String(data.get("category")),
  };
  const rules = {};
  if (data.get("unpaid")) rules.unpaid = true;
  const least = data.get("amount_at_least_cents");
  if (least !== "" && least != null) rules.amount_at_least_cents = Number(least);
  const before = data.get("due_on_or_before");
  if (before) rules.due_on_or_before = String(before);
  const categoryIs = data.get("category_is");
  if (categoryIs) rules.category_is = String(categoryIs);
  if (!Number.isInteger(record.amount_cents) || record.amount_cents < 0 || !/^[A-Z]{3}$/.test(record.currency) || !isIsoDate(record.due_on)) {
    out.hidden = false;
    out.textContent = "Check the record: amount must be a non-negative integer, currency a 3-letter code, due date YYYY-MM-DD.";
    return;
  }
  if (Object.keys(rules).length === 0) {
    out.hidden = false;
    out.textContent = "Ask at least one question.";
    return;
  }
  const answers = evaluate(record, rules);
  out.hidden = false;
  out.textContent = JSON.stringify({ answers, all_passed: Object.values(answers).every(Boolean), source: "local-page, not Terminal 3" }, null, 2);
});

const dash = document.getElementById("dash");
fetch("./data/traction.json")
  .then((r) => r.json())
  .then((t) => {
    const rows = [
      ["Live T3 connected", String(t.live_t3_connected)],
      ["Live unique DIDs", String(t.live_unique_dids)],
      ["Live credits consumed", t.live_credits_consumed == null ? "not recorded" : String(t.live_credits_consumed)],
      ["Local mock events", String(t.local_mock_events)],
      ["Local mock unique IDs", String(t.local_mock_unique_dids)],
    ];
    dash.innerHTML = "";
    for (const [k, v] of rows) {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      dash.append(dt, dd);
    }
    const note = document.createElement("p");
    note.textContent = t.live_credits_note + " " + t.local_mock_note;
    dash.after(note);
  })
  .catch(() => {
    dash.textContent = "Traction file not loaded.";
  });
