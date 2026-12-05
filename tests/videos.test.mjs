import { test } from "node:test";
import assert from "node:assert/strict";
import { CASE_VIDEOS, casesIn, videosFor, secureUrl } from "../src/js/core/videos.js";
import { hasContent, loadBank } from "./helpers/bank.mjs";

test("les liens vidéo pointent tous vers les fichiers MP4 de la FIVB", () => {
  const all = Object.values(CASE_VIDEOS).flat();
  assert.ok(all.length >= 80, `${all.length} liens`);
  for (const url of all) assert.match(url, /^https?:\/\/www\.fivbacademy\.com\/.+\.mp4$/i, url);
  for (const k of Object.keys(CASE_VIDEOS)) assert.match(k, /^\d+\.\d+(\.\d+)?$/, k);
});

test("extraction des numéros de cas et passage en https", () => {
  assert.deepEqual(casesIn("Casebook 2025 – cas 3.27.1 · R. 11.3.1"), ["3.27.1"]);
  assert.deepEqual(casesIn("R. 7.4"), []);
  assert.equal(videosFor({ reference: "Casebook 2025 – cas 2.7 · R. 7.4.3.1" }).length, 2);
  assert.equal(secureUrl("http://www.fivbacademy.com/a.mp4"), "https://www.fivbacademy.com/a.mp4");
});

test("une bonne partie des questions du Casebook ont leur vidéo", { skip: hasContent ? false : "content/ absent" }, async () => {
  const { bank } = await loadBank();
  const linked = bank.filter((q) => q.theme === "K" && videosFor(q).length).length;
  assert.ok(linked >= 60, `${linked} questions avec vidéo`);
});
