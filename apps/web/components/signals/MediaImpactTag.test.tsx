import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { MediaImpactTag } from "./MediaImpactTag";

function visibleText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (err) {
    console.error(`✖ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

runTest("no tag when media_impact_entity is null", () => {
  const html = renderToStaticMarkup(createElement(MediaImpactTag, { entity: null }));
  assert.equal(html, "");
});

runTest("card tag shows [Media-Impact] and the fixed copy only, no internal instruction text", () => {
  const html = renderToStaticMarkup(createElement(MediaImpactTag, { entity: "OPEC" }));
  const text = visibleText(html);
  assert.match(text, /\[Media-Impact\]/);
  assert.match(html, /Sourced historical reaction pattern for this communicator/);
  assert.match(html, /Historical pattern only — not a forecast/);
  assert.equal(/buy|sell|recommend/i.test(html), false);
  assert.match(html, /data-testid="media-impact-tag"/);
});

runTest("detail expansion names the entity and the fixed copy, never a caveat column value", () => {
  const html = renderToStaticMarkup(
    createElement(MediaImpactTag, { entity: "US President", expanded: true }),
  );
  const text = visibleText(html);
  assert.match(text, /\[Media-Impact\]/);
  assert.match(text, /US President/);
  assert.match(text, /Sourced historical reaction pattern for this communicator/);
  assert.match(text, /Historical pattern only — not a forecast/);
  assert.equal(/buy|sell/i.test(text), false);
});
