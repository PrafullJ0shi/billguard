"use strict";

/** Pure bill-check rules. Answers are booleans only. Never return a stored value. */

const CATEGORIES = new Set(["rent", "utilities", "invoice", "tax", "other"]);
const STATUSES = new Set(["paid", "unpaid"]);

function isIsoDate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}

function parseRecord(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("record must be an object");
  }
  const amount_cents = input.amount_cents;
  if (!Number.isInteger(amount_cents) || amount_cents < 0) {
    throw new Error("amount_cents must be a non-negative integer");
  }
  const currency = input.currency;
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
    throw new Error("currency must be a 3-letter ISO code");
  }
  if (!isIsoDate(input.due_on)) {
    throw new Error("due_on must be YYYY-MM-DD");
  }
  if (!STATUSES.has(input.status)) {
    throw new Error("status must be paid or unpaid");
  }
  if (!CATEGORIES.has(input.category)) {
    throw new Error("category must be rent, utilities, invoice, tax, or other");
  }
  return {
    amount_cents,
    currency,
    due_on: input.due_on,
    status: input.status,
    category: input.category,
  };
}

const ALLOWED_RULES = new Set([
  "unpaid",
  "paid",
  "due_on_or_before",
  "due_on_or_after",
  "amount_at_least_cents",
  "amount_at_most_cents",
  "currency_is",
  "category_is",
]);

function parseRules(input) {
  if (!input || typeof input !== "object" || Array.isArray(input) || !input.rules || typeof input.rules !== "object") {
    throw new Error("rules must be an object under the rules key");
  }
  const names = Object.keys(input.rules);
  if (names.length === 0) throw new Error("ask at least one rule");
  for (const name of names) {
    if (!ALLOWED_RULES.has(name)) throw new Error(`unknown rule: ${name}`);
  }
  return input.rules;
}

function evaluate(record, rules, todayIso) {
  if (!isIsoDate(todayIso)) throw new Error("today must be YYYY-MM-DD");
  const answers = {};
  for (const [name, raw] of Object.entries(rules)) {
    switch (name) {
      case "unpaid":
        answers.unpaid = record.status === "unpaid";
        break;
      case "paid":
        answers.paid = record.status === "paid";
        break;
      case "due_on_or_before":
        if (!isIsoDate(raw)) throw new Error("due_on_or_before must be YYYY-MM-DD");
        answers.due_on_or_before = record.due_on <= raw;
        break;
      case "due_on_or_after":
        if (!isIsoDate(raw)) throw new Error("due_on_or_after must be YYYY-MM-DD");
        answers.due_on_or_after = record.due_on >= raw;
        break;
      case "amount_at_least_cents":
        if (!Number.isInteger(raw) || raw < 0) throw new Error("amount_at_least_cents must be a non-negative integer");
        answers.amount_at_least_cents = record.amount_cents >= raw;
        break;
      case "amount_at_most_cents":
        if (!Number.isInteger(raw) || raw < 0) throw new Error("amount_at_most_cents must be a non-negative integer");
        answers.amount_at_most_cents = record.amount_cents <= raw;
        break;
      case "currency_is":
        if (typeof raw !== "string" || !/^[A-Z]{3}$/.test(raw)) throw new Error("currency_is must be a 3-letter ISO code");
        answers.currency_is = record.currency === raw;
        break;
      case "category_is":
        if (!CATEGORIES.has(raw)) throw new Error("category_is must be a known category");
        answers.category_is = record.category === raw;
        break;
      default:
        throw new Error(`unknown rule: ${name}`);
    }
  }
  return answers;
}

function redactRecord() {
  return { stored: true };
}

module.exports = {
  CATEGORIES,
  ALLOWED_RULES,
  parseRecord,
  parseRules,
  evaluate,
  redactRecord,
};
