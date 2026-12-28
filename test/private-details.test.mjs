// This repo is public and the homelab map is about real machines. Nothing in the repo may name
// the hardware, give an address, or hold a key. A failure says which file and line, and what kind
// of thing it is, but never repeats it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);

// Hardware, machine and domain names are listed as hashes, so this file doesn't name them either. To add one:
//   node -e 'console.log(require("crypto").createHash("sha256").update("map:"+"theword").digest("hex").slice(0,12))'
// Lower case, letters and digits only. Two words with one space, dot or dash between them are also tried as one.
const hash = (word) => createHash("sha256").update("map:" + word).digest("hex").slice(0, 12);
const NAMES = new Set(`
0247bc0d4a19 0713dce95e38 07a2e47f33ae 0c4bb06a92a2 18f8d96bab1e 1c69c5b6c0c3 1ffe3c484350 3356cc25f741
3b1f0c3a3279 40d2c30f4f9f 41afce85456d 41c9e42fc80a 48d1cd410845 50fdbe80699e 531ab56eed75 5975edadf650
5f673deff43a 659e124e7965 678d5893f6d1 6d2b5d718c51 716f241059eb 72d2157da2e3 769e8c3afc41 7d5e04546999
83749206fde5 85ad1cfa6f1c 959f03f76b51 987d2e19a399 a58c41e74b52 af8770fc1df6 b545a74a3dc7 b594d1e26500
b9bd8536f0c5 b9c946cab8e9 cfb1e3e1f33d d127585f59ee d1fd778dd1c8 d5a50be2493c dcc1e9841059 ddda6ca6f222
e1cd85040fa2 e347ab88144d e4baa9674358 e67c2b991c03 ebd7d69d28f1 fbc8acaddaae
`.trim().split(/\s+/));

// Files that used one of these words before the map existed, for something else.
const OTHER_USE = new Set(["wire/words.txt", "hub/tools/rackwright/model.js", "test/rackwright.test.mjs"]);

const seen = new Map();                                                      // most words come up again and again
const named = (word, names) => { if (names !== NAMES) return names.has(hash(word)); if (!seen.has(word)) seen.set(word, names.has(hash(word))); return seen.get(word); };
function hasName(line, names) {
  // as written, and with camelCase taken apart
  for (const text of new Set([line, line.replace(/([a-z\d])([A-Z])/g, "$1 $2")])) {
    let last = null;
    for (const { 0: word, index } of text.toLowerCase().matchAll(/[a-z\d]+/g)) {
      if (word.length > 2 && word.length < 24 && named(word, names)) return true;
      const near = last && index - last.end === 1 && /[\s._-]/.test(text[last.end]) && last.word.length > 1 && word.length > 1;
      if (near && last.word.length + word.length < 24 && named(last.word + word, names)) return true;
      last = { word, end: index + word.length };
    }
  }
  return false;
}

// Loopback, "any", and the ranges set aside for examples are fine. Every other address is not.
const EXAMPLE_IP = /^(127\.|0\.0\.0\.0$|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)/;
const IP = /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.]*\d)/g;
const PATTERNS = [
  ["a private IPv6 address", /(?<![\w:])(?:fe80|f[cd][\da-f]{2})(?::[\da-f]{0,4}){2,7}/i],
  ["a hardware address", /(?<![\w:-])(?!00[:-]00[:-]5e[:-]00[:-]53)[\da-f]{2}([:-])(?:[\da-f]{2}\1){4}[\da-f]{2}(?![\w:-])/i],
  ["a private network name", /\b[\w-]+\.ts\.net\b/i],
  ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["a service token", /\b(?:gh[pousr]_\w{36}|github_pat_\w{40}|AKIA[A-Z\d]{16}|xox[abprs]-[\w-]{20}|sk-[\w-]{32}|tskey-[\w-]{16})/],
  ["an API token", /PVEAPIToken=\S+=[\da-f]{8}-|(?<![\w-])\d{1,3}-[A-Za-z\d]{64}(?![\w])/],
  ["a key or password", /(?:secret|passw(?:or)?d|api_?key|token|_key)["']?\s*[:=]\s*["']?(?=[\w+/-]*\d)(?=[\w+/-]*[A-Za-z])[\w+/-]{32,}/i],
];

function leaks(text, names = NAMES) {
  const out = [];
  text.split("\n").forEach((line, i) => {
    if (hasName(line, names)) out.push([i + 1, "a private name"]);
    if ((line.match(IP) || []).some((ip) => !EXAMPLE_IP.test(ip))) out.push([i + 1, "an IP address"]);
    for (const [kind, re] of PATTERNS) if (re.test(line)) out.push([i + 1, kind]);
  });
  return out;
}

test("each kind of private detail is caught, and ordinary text isn't", () => {
  // put together here so that this file passes its own check
  const j = (sep, ...parts) => parts.join(sep), hex = "0123456789abcdef", long = "a1B2c3D4".repeat(8);
  const names = new Set(["acmebox", "zz9000"].map(hash));
  for (const text of ["An ACMEBOX here", "acme-box", "const acmeBoxLid = 1", "acme_box_lid", "model ZZ-9000", "zz9000.png"]) assert.deepEqual(leaks(text, names), [[1, "a private name"]], text);
  const bad = {
    "an IP address": [j(".", 192, 168, 1, 5), `http://${j(".", 10, 0, 0, 1)}:8006/`, j(".", 100, 101, 102, 103)],
    "a private IPv6 address": [j(":", "fe80", "", "1ff", "fe23"), j(":", "fd7a", "115c", "a1e0", "", "1")],
    "a hardware address": [j(":", "a4", "bb", "6d", "01", "02", "03"), j("-", "A4", "BB", "6D", "01", "02", "03")],
    "a private network name": [j(".", "box", "tail1234", "ts", "net")],
    "a private key": [j(" ", "-----BEGIN", "OPENSSH PRIVATE KEY-----")],
    "a service token": [j("_", "ghp", "a1B2".repeat(9)), j("", "AKIA", "ABCD1234".repeat(2))],
    "an API token": [j("-", 3, long), j("=", "PVEAPIToken", "user@pve!name", j("-", hex.slice(0, 8), "aaaa"))],
    "a key or password": [`MAP_KEY=${long}`, `"password": "${long}"`],
  };
  for (const [kind, list] of Object.entries(bad)) for (const text of list) assert.ok(leaks(`one\n${text}`).some(([line, k]) => line === 2 && k === kind), kind);
  for (const text of ["192.0.2.10 and 127.0.0.1", "version 1.2.3", "at 12:30:45", "MAP_STATS_KEY=", "const key = props.key", "00:00:5e:00:53:01", "sha256-abc", "8x 2.5G"]) assert.deepEqual(leaks(text), [], text);
});

test("nothing in the repo names the hardware, gives an address or holds a key", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(Boolean);
  assert.ok(files.includes("hub/tools/homelab-map/model/homelab.gltf"));
  const found = [];
  for (const file of files) {
    if (hasName(file, NAMES)) found.push(`${file}: a private name in the file's name`);
    if (/\.(png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|bin|glb|pdf|mp[34]|m4a|wav|ogg|webm|zip|gz|wasm|svg)$/i.test(file)) continue;
    let text; try { text = readFileSync(new URL(file.split("/").map(encodeURIComponent).join("/"), root), "utf8"); } catch (e) { if (e.code === "ENOENT") continue; throw e; }
    for (const [line, kind] of leaks(text, OTHER_USE.has(file) ? new Set() : NAMES)) found.push(`${file}:${line}: ${kind}`);
  }
  assert.deepEqual(found.slice(0, 40), []);
});
