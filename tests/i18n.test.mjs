import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { languages } from "../js/i18n/index.js";

const keys = (node, prefix = "") =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "object" ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

const reference = keys(languages[0].dictionary).sort();
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("every language has exactly the same keys as english", () => {
  for (const { code, dictionary } of languages) {
    assert.deepEqual(keys(dictionary).sort(), reference, code);
  }
});

test("no translation is empty", () => {
  for (const { code, dictionary } of languages) {
    const values = keys(dictionary).map((key) => key.split(".").reduce((node, part) => node[part], dictionary));
    assert.ok(values.every((value) => value.trim().length > 0), code);
  }
});

test("language codes are unique and english is the default", () => {
  assert.equal(new Set(languages.map((language) => language.code)).size, languages.length);
  assert.equal(languages[0].code, "en");
  assert.deepEqual(languages.map((language) => language.code), ["en", "es", "de", "fr", "ru"]);
});

test("english copy matches the approved text", () => {
  const { entrance, hero, project, contact } = languages[0].dictionary;
  assert.equal(`${entrance.titleA} ${entrance.titleB}`, "Ideas become reality.");
  assert.equal(`${hero.titleA} ${hero.titleB}`, "We build what moves your ideas forward.");
  assert.equal(project.label, "CURRENT PROJECT / 001");
  assert.equal(contact.title, "Have something worth building?");
});

test("the unfinished project is never mentioned and Vyrnn appears as the only project", () => {
  const everything = html + JSON.stringify(languages.map((language) => language.dictionary));
  assert.doesNotMatch(everything, /amatista/i);
  assert.equal((html.match(/data-i18n="project\.label"/g) ?? []).length, 1);
});

test("the page never uses native select elements", () => {
  assert.doesNotMatch(html, /<select/i);
});

test("brand and project names are always lowercase", () => {
  const everything = html + JSON.stringify(languages.map((language) => language.dictionary));
  assert.doesNotMatch(everything, /Corem4thh|COREM4THH|Vyrnn|VYRNN/);
});

test("the favicon is a PNG referenced from the html", () => {
  const png = readFileSync(new URL("../assets/favicon.png", import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.match(html, /<link rel="icon" type="image\/png" href="assets\/favicon\.png">/);
  assert.doesNotMatch(html, /favicon\.svg/);
});

test("the audio path is unchanged", () => {
  assert.match(readFileSync(new URL("../js/config.js", import.meta.url), "utf8"), /src: "public\/audio\/ambient\.mp3"/);
});

test("contact offers only the personal discord profile and no join wording or email", () => {
  const everything = html + JSON.stringify(languages.map((language) => language.dictionary));
  assert.doesNotMatch(everything, /discord\.gg|join our|únete|beitreten|rejoindre|присоединяйтесь|mailto:|@[a-z0-9-]+\.[a-z]{2,}/i);
  assert.match(html, /https:\/\/discord\.com\/users\/1365534462930063473/);
});

test("there is exactly one language selector", () => {
  assert.equal((html.match(/<div class="lang"/g) ?? []).length, 1);
  assert.equal((html.match(/class="lang-btn"/g) ?? []).length, 1);
});

test("open graph metadata and a 1200x630 image are present", () => {
  for (const tag of ["og:title", "og:description", "og:image", "og:url"]) assert.match(html, new RegExp(`property="${tag}" content="[^"]+"`));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /property="og:image" content="https:\/\/[^"]+\/assets\/og\.png"/);
  const png = readFileSync(new URL("../assets/og.png", import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
