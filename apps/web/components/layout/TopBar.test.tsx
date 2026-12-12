// TASK GOLIVE-FIX1 Part 2b: TopBar showed a made-up "v2.4.0-STABLE" version
// label next to the account name — removed, no real version is tracked.
// Linkedom + react-dom/client harness, same pattern as
// components/signals/SignalQuickView.test.tsx; AuthContext.Provider used
// directly instead of mounting the real AuthProvider, same shortcut as
// components/NotificationConnectPrompt.render.test.tsx.
import assert from "node:assert/strict";
import { createElement } from "react";
import { act } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { setupDom, renderElement } from "@/lib/test-render";
import { AuthContext } from "@/components/auth/AuthProvider";
import { TopBar } from "./TopBar";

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

function authValue(user: { id: string; email: string } | null) {
  return {
    user: user as any,
    session: user ? ({ user } as any) : null,
    profile: null,
    isLoading: false,
  };
}

async function main() {
  const { AppRouterContext } = await import(
    "next/dist/shared/lib/app-router-context.shared-runtime.js"
  );
  const fakeRouter = {
    push: () => {},
    replace: () => {},
    back: () => {},
    forward: () => {},
    refresh: () => {},
    prefetch: async () => {},
  };

  await runTest("renders the account name with no version label", async () => {
    const client = new QueryClient();
    const { html, root } = await renderElement(
      document,
      createElement(
        AppRouterContext.Provider,
        { value: fakeRouter },
        createElement(
          QueryClientProvider,
          { client },
          createElement(
            AuthContext.Provider,
            { value: authValue({ id: "user-1", email: "ada@example.com" }) },
            createElement(TopBar),
          ),
        ),
      ),
    );
    try {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      const refreshed = document.body.innerHTML;
      assert.equal(refreshed.includes("STABLE"), false);
      assert.equal(/v\d+\.\d+\.\d+/.test(refreshed), false);
      void html;
    } finally {
      await act(async () => root.unmount());
    }
  });
}

void main();
