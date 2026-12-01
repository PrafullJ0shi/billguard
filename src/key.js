"use strict";

const fs = require("node:fs");
const KEY_FILE = "/workspace/secrets/t3n_api_key";

function loadT3nKey() {
  const env = (process.env.T3N_API_KEY || "").trim();
  if (env) return env;
  if (fs.existsSync(KEY_FILE)) {
    const line = fs.readFileSync(KEY_FILE, "utf8").trim().split(/\r?\n/)[0].trim();
    return line || null;
  }
  return null;
}

function keyPresent() {
  return Boolean(loadT3nKey());
}

module.exports = { loadT3nKey, keyPresent, KEY_FILE };
