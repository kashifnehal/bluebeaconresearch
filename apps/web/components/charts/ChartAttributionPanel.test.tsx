import assert from "node:assert/strict";
import { createElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

declare module "linkedom" {
  export function parseHTML(html: string): { window: any; document: Document };
}

import { parseHTML } from "linkedom";

const { window, document } = parseHTML("<!doctype html><html><body></body></html>");
const g = globalThis as any;
for (const key of ["window", "document", "HTMLElement", "Element", "Node", "DocumentFragment", "MutationObserver"] as const) {
  Object.defineProperty(g, key, {
    value: key === "window" ? window : key === "document" ? document : (window as any)[key],
    configurable: true,
  });
}
const computed = () => ({
  getPropertyValue: () => "",
  contentVisibility: "visible",
  display: "block",
});
g.getComputedStyle = computed;
(window as any).getComputedStyle = computed;
const raf = (cb: (time: number) => void) => setTimeout(() => cb(Date.now()), 0);
const caf = (id: number) => clearTimeout(id);
g.requestAnimationFrame = raf;
g.cancelAnimationFrame = caf;
(window as any).requestAnimationFrame = raf;
(window as any).cancelAnimationFrame = caf;
g.IS_REACT_ACT_ENVIRONMENT = true;

function visibleText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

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

async function render(props: Record<string, unknown>): Promise<{ html: string; root: Root }> {
  const { ChartAttributionPanel } = await import("./ChartAttributionPanel");
  document.body.replaceChildren();
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(
      createElement(ChartAttributionPanel, {
        loading: false,
        error: false,
        results: null,
        noRecordBefore: null,
        onClose: () => {},
        onRetry: () => {},
        ...props,
      }),
    );
  });
  return { html: document.body.innerHTML, root };
}

async function main() {
  await runTest("heading reads 'BBR signals near this date', not the old question", async () => {
    const { html, root } = await render({});
    const text = visibleText(html);
    assert.match(text, /BBR signals near this date/);
    assert.equal(html.includes("Why did this move happen"), false);
    await act(async () => root.unmount());
  });

  await runTest("shows at most 2 result rows even when passed more", async () => {
    const results = [
      { id: "a", title: "Event A", eventDate: "2026-11-19T00:00:00.000Z", hoursBefore: 5, severity: 6 },
      { id: "b", title: "Event B", eventDate: "2026-11-18T00:00:00.000Z", hoursBefore: 29, severity: 4 },
      { id: "c", title: "Event C", eventDate: "2026-11-17T00:00:00.000Z", hoursBefore: 53, severity: 2 },
    ];
    const { html, root } = await render({ results });
    const rows = html.match(/data-testid="chart-attribution-result"/g) ?? [];
    assert.equal(rows.length, 2);
    const text = visibleText(html);
    assert.match(text, /Event A/);
    assert.match(text, /Event B/);
    assert.equal(text.includes("Event C"), false);
    await act(async () => root.unmount());
  });

  await runTest("shows the no-record message when noRecordBefore is set, formatted as a date only", async () => {
    const { html, root } = await render({ noRecordBefore: "2026-08-10T10:20:50Z" });
    const text = visibleText(html);
    assert.match(text, /BBR has no signal record before/);
    assert.match(text, /Aug 10, 2026/);
    assert.equal(text.includes("10:20"), false);
    await act(async () => root.unmount());
  });

  await runTest("shows the empty-window message when there's no record gap and no results", async () => {
    const { html, root } = await render({ results: [] });
    const text = visibleText(html);
    assert.match(text, /No clearly related event found in BBR's tracked history for this window/);
    await act(async () => root.unmount());
  });

  await runTest("loading shows a skeleton, not the result or empty copy", async () => {
    const { html, root } = await render({ loading: true, results: [] });
    assert.equal(html.includes("No clearly related event"), false);
    await act(async () => root.unmount());
  });
}

void main();
