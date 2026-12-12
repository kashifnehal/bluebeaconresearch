// TASK GOLIVE-FIX1 Part 2a: the public "Analysis" row (Classifier check,
// relabeled by publicStatusName()) must read Degraded once the newest
// anthropic service-health row is rate_limited or error, not just when no
// signal in the 6 h window classified via Claude. Linkedom + react-dom/client
// harness, same pattern as components/signals/SignalQuickView.test.tsx.
import assert from "node:assert/strict";
import { createElement } from "react";
import { act } from "react";

import { setupDom, renderElement } from "@/lib/test-render";
import { StatusSystemList } from "./page";

const document = setupDom();

function runTest(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      console.log(`✔ ${name}`);
    })
    .catch((err) => {
      console.error(`✖ ${name}`);
      console.error(err);
      process.exitCode = 1;
    });
}

function rowText(html: string, label: string): string {
  const re = new RegExp(`${label}[\\s\\S]{0,400}`);
  return html.match(re)?.[0] ?? "";
}

async function main() {
  await runTest("Analysis row reads Degraded when the Classifier check is Degraded", async () => {
    const { html, root } = await renderElement(
      document,
      createElement(StatusSystemList, {
        systems: [
          { name: "Intelligence Feed", status: "Operational" },
          { name: "Classifier", status: "Degraded" },
        ],
      }),
    );
    try {
      assert.match(rowText(html, "Analysis"), />Degraded</);
    } finally {
      await act(async () => root.unmount());
    }
  });

  await runTest("Analysis row reads Operational when the Classifier check is Operational", async () => {
    const { html, root } = await renderElement(
      document,
      createElement(StatusSystemList, {
        systems: [
          { name: "Intelligence Feed", status: "Operational" },
          { name: "Classifier", status: "Operational" },
        ],
      }),
    );
    try {
      assert.match(rowText(html, "Analysis"), />Operational</);
    } finally {
      await act(async () => root.unmount());
    }
  });
}

void main();
