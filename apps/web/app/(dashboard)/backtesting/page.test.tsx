import assert from "node:assert/strict";
import { createElement } from "react";
import { act } from "react";

import { setupDom, renderElement } from "@/lib/test-render";
import BacktestingPage from "./page";

const document = setupDom();

async function runTest(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✔ ${name}`);
  } catch (err) {
    console.error(`✖ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

function reactProps(el: Element): any {
  const propsKey = Object.getOwnPropertyNames(el).find((k) => k.startsWith("__reactProps$"))!;
  return (el as any)[propsKey];
}

function typeInto(el: Element, value: string) {
  reactProps(el).onChange({ target: { value } });
}

async function main() {
  await runTest("renders inside page-shell at wide width with no md:fixed element", async () => {
    const { html, root } = await renderElement(document, createElement(BacktestingPage));
    assert.match(html, /data-testid="page-shell"/);
    assert.match(html, /max-w-\[1440px\]/);
    assert.doesNotMatch(html, /md:fixed/);
    await act(async () => root.unmount());
  });

  await runTest("with available:false, shows the honest one-line state and no chart, table or digit", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ results: [], available: false }), { status: 200 })) as typeof fetch;

    const { root } = await renderElement(document, createElement(BacktestingPage));
    try {
      const input = [...document.querySelectorAll("input")].find(
        (i) => (i as HTMLInputElement).type === "text",
      ) as HTMLInputElement;
      assert.ok(input, "expected the Event Type text input");

      await act(async () => typeInto(input, "Coup"));
      await new Promise((resolve) => setTimeout(resolve, 600));
      await act(async () => {});

      const honest = document.querySelector('[data-testid="backtest-honest-state"]');
      assert.ok(honest, "expected the honest-state block to render");
      const text = honest!.textContent?.trim();
      assert.equal(text, "No backtest results are available yet.");
      assert.doesNotMatch(text ?? "", /\d/);
      assert.doesNotMatch(document.body.innerHTML, /data-testid="backtest-results"/);
    } finally {
      globalThis.fetch = original;
      await act(async () => root.unmount());
    }
  });
}

main();
