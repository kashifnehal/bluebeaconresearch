// TASK GOLIVE-FIX1 Part 1d: "Ask about this signal" showed the generic
// "couldn't load this conversation because of a server problem" copy right
// on page load. Root cause (apps/web/lib/supabase-server.ts createClient(),
// used by this route's getAccessToken()): a brand-new GoTrueClient per call,
// so a concurrent token refresh from another route racing the same auth
// cookies could throw inside getAccessToken() and surface as an uncaught
// 500 — the one caller of createClient() the HEALTH-3 Part 1 concurrent-
// refresh dedup fix (commit 776e714) didn't yet cover. A real empty
// conversation (GET returns 200 with an empty array) was never the actual
// bug: it already rendered the normal empty-state input, as the first test
// below confirms. Linkedom + react-dom/client harness, same pattern as
// components/signals/SignalQuickView.test.tsx.
import assert from "node:assert/strict";
import { createElement } from "react";
import { act } from "react";

import { setupDom, renderElement, visibleText } from "@/lib/test-render";
import { SignalChatPanel } from "./SignalChatPanel";

const document = setupDom();

// SignalChatPanel scrolls its message list on mount — linkedom's elements
// don't implement scrollTo at all (same shim as EventDetailClient.render.test.tsx).
if (typeof (globalThis as any).HTMLElement.prototype.scrollTo !== "function") {
  (globalThis as any).HTMLElement.prototype.scrollTo = function scrollTo() {};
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

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}

async function main() {
  await runTest("an empty conversation shows the normal empty input, never the server-problem error", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ data: [], hasMore: false, nextBefore: null }), {
        status: 200,
      })) as typeof fetch;

    const { html, root } = await renderElement(
      document,
      createElement(SignalChatPanel, { signalId: "signal-1" }),
    );
    try {
      await flush();
      const refreshed = document.body.innerHTML;
      assert.equal(document.querySelector('[data-testid="signal-chat-history-error"]'), null);
      assert.equal(refreshed.includes("couldn't load this conversation"), false);
      assert.match(refreshed, /data-testid="signal-chat-empty-state"/);
      assert.equal(document.querySelector("input")?.hasAttribute("disabled"), false);
      void html;
    } finally {
      await act(async () => root.unmount());
      globalThis.fetch = original;
    }
  });

  await runTest("a real upstream failure still shows the calm server-problem copy", async () => {
    const original = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({}), { status: 500 })) as typeof fetch;

    const { root } = await renderElement(
      document,
      createElement(SignalChatPanel, { signalId: "signal-2" }),
    );
    try {
      await flush();
      const text = visibleText(document.body.innerHTML);
      assert.match(text, /couldn't load this conversation because of a server problem/);
    } finally {
      await act(async () => root.unmount());
      globalThis.fetch = original;
    }
  });
}

void main();
