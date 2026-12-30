// A net is drawn once the piece that draws nets is loaded, as main.ts loads it, and in the colors styles.css sets.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { readBlock } from "../src/block.ts";

const net = JSON.stringify({
  groophNet: 0,
  id: "tiny",
  name: "Tiny classifier",
  version: 1,
  blocks: [
    { id: "x", kind: "input", name: "Image" },
    { id: "fc", kind: "linear", name: "Linear" },
    { id: "y", kind: "output", name: "Class" },
  ],
  links: [
    { id: "l1", from: "x", to: "fc" },
    { id: "l2", from: "fc", to: "y" },
  ],
});

test("a net is drawn in both layouts, and says so when it is given a view", async () => {
  const { render } = await import("grooph/browser");
  await import("grooph/browser/net");
  for (const layout of ["phone", "wide"] as const) assert.match(render(net, { layout }).svg, /^<svg [^>]*class="grooph-picture" data-picture="net"/);
  const { options, json } = readBlock(`view: stairs\n${net}`);
  assert.throws(() => render(json, options), /A net has no view option/);
});

test("a net's colors are the ones the style sheet sets", async () => {
  const { render } = await import("grooph/browser");
  await import("grooph/browser/net");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const used = new Set([...render(net).svg.matchAll(/var\((--gp-[a-z0-9-]+)/g)].map((m) => m[1]!));
  assert.ok(used.size > 0);
  assert.deepEqual([...used].filter((name) => !css.includes(`${name}:`)), []);
});
