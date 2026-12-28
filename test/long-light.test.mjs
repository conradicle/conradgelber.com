import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const page = read("long-light/index.html");
const headers = read("_headers");

test("the page follows the site's rules for a page", () => {
  assert.match(page, /<a class="skip" href="#main">Skip to main content<\/a>/);
  assert.match(page, /<main id="main">/);
  for (const link of ["/games/", "/accessibility/", "/changelog/"]) assert.ok(page.includes(`<a href="${link}">`), link);
  assert.match(page, /<link rel="canonical" href="https:\/\/conradgelber\.com\/long-light\/">/);
  assert.match(page, /<title>Long Light &middot; Conrad Gelber<\/title>/);
  assert.doesNotMatch(page, /[\u2013\u2014]/, "no long dashes");
});

test("the page loads the same site script as the other game pages", () => {
  const mine = page.match(/<script src="\/js\/site\.js\?v=(\d+)" data-app><\/script>/);
  assert.ok(mine, "site.js tag");
  const theirs = read("tidewright/index.html").match(/\/js\/site\.js\?v=(\d+)/)[1];
  assert.equal(mine[1], theirs, "rebuild the game with the new site.js version (see DEPLOY.md)");
});

test("nothing on the page needs the content security policy loosened", () => {
  assert.doesNotMatch(page, /<script(?![^>]*\bsrc=)[^>]*>/, "no inline script");
  assert.doesNotMatch(page, /<style[\s>]|\sstyle="/, "no inline style");
  assert.doesNotMatch(page, /\son[a-z]+="/, "no inline event handler");
  for (const m of page.matchAll(/(?:src|href)="(https?:)?\/\/[^"]*"/g)) assert.ok(m[0].includes('"https://conradgelber.com/'), m[0]);
  assert.equal(headers.match(/Content-Security-Policy:/g).length, 1, "one policy for the whole site");
});

test("every file the page names is there, and nothing else is", () => {
  const named = [...page.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(named.length >= 3);
  for (const file of named) assert.ok(existsSync(new URL("../long-light/" + file, import.meta.url)), file);
  assert.deepEqual(readdirSync(new URL("../long-light/", import.meta.url)).sort(), ["assets", "index.html"]);
  const assets = readdirSync(new URL("../long-light/assets/", import.meta.url));
  for (const file of assets) assert.match(file, /^[\w.-]+-[\w-]{8}\.(js|css|woff2)$/, file + " has a hash in its name");
  // the two workers are started by the game's script, which names them
  const script = read("long-light/" + named.find((f) => f.endsWith(".js")));
  for (const file of assets.filter((f) => f.includes(".worker-"))) assert.ok(script.includes(file), file);
});

test("the build is the public one: no test handle and no source map", () => {
  for (const file of readdirSync(new URL("../long-light/assets/", import.meta.url)).filter((f) => f.endsWith(".js"))) {
    const text = read("long-light/assets/" + file);
    for (const word of ["__game", "__boot", "sourceMappingURL"]) assert.ok(!text.includes(word), file + ": " + word);
  }
});

test("its headers allow a gamepad and full screen there and nowhere else", () => {
  const rule = (path) => headers.slice(headers.indexOf("\n" + path + "\n")).split("\n\n")[0];
  const site = headers.match(/^\/\*\n[\s\S]*?Permissions-Policy: (.*)/m)[1];
  const mine = rule("/long-light/*");
  assert.match(mine, /^\s+! Permissions-Policy$/m);
  assert.ok((mine + "\n").includes("  Permissions-Policy: " + site.replace("fullscreen=()", "fullscreen=(self)").replace("gamepad=()", "gamepad=(self)") + "\n"), "the site's policy with those two allowed");
  assert.match(site, /fullscreen=\(\)/);
  assert.match(site, /gamepad=\(\)/);
  assert.match(rule("/long-light/assets/*"), /Cache-Control: public, max-age=31536000, immutable/);
});

test("it is listed where a game is listed", () => {
  assert.match(read("games/index.html"), /<h3 class="gname"><a href="\/long-light\/">Long Light<\/a><\/h3>/);
  assert.ok(read("sitemap.xml").includes("<loc>https://conradgelber.com/long-light/</loc>"));
  assert.ok(read("js/speculation-rules.json").includes('"/long-light{/*}?"'));
  assert.ok(JSON.parse(read("js/site-index.json")).items.some((item) => item.url === "/long-light/"));
  assert.ok(read("accessibility/index.html").includes('<a href="/long-light/">Long Light</a>'));
});
