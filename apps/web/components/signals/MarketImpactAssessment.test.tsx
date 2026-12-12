import assert from "node:assert/strict";
import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Signal } from "@blue-beacon-research/shared";

import { setupDom, renderElement, visibleText as clientVisibleText } from "@/lib/test-render";
import { MarketImpactAssessment } from "./MarketImpactAssessment";
import {
  GPR_FALLBACK_SENTENCE,
  GRAIN_FALLBACK_SENTENCE,
  MARKET_IMPACT_BASELINE_NOTE,
  MARKET_IMPACT_CHECKPOINT_HOURS,
  MARKET_IMPACT_DISCLAIMER,
  PREVIEW_NOTE,
} from "@/lib/market-impact-assessment";

function visibleText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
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

function baseSignal(overrides: Partial<Signal> = {}): Signal {
  return {
    id: "test-signal",
    title: "Test",
    summary: "Summary",
    severity: 7,
    confidence: 0.88,
    eventType: "conflict",
    country: "Yemen",
    region: "middle-east",
    sourcesCount: 2,
    commodityImpacts: [],
    currencyPairImpacts: [],
    isBreaking: false,
    isActive: true,
    createdAt: "2026-09-13T00:00:00Z",
    ...overrides,
  };
}

runTest("mechanism + commodity case shows named parts and no visible confidence percent", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism:
          "Threat to tanker traffic through the Strait of Hormuz → crude oil supply risk.",
        eventCategory: "armed_conflict_security",
        commodityImpacts: [
          { asset: "USOIL", direction: "up", confidence: 0.88 },
        ],
      }),
    }),
  );
  const text = visibleText(html);
  assert.match(text, /MARKET IMPACT ASSESSMENT/);
  assert.equal(text.includes("PROJECTED IMPACT"), false);
  assert.match(text, /Market mechanism/);
  assert.match(text, /Threat to tanker traffic through the Strait of Hormuz/);
  assert.match(text, /Affected market\(s\)/);
  assert.match(text, /USOIL/);
  assert.match(text, /Direction/);
  assert.match(text, /Up/);
  assert.match(text, /Armed Conflict & Security/);
  assert.equal(text.includes("88%"), false);
  assert.equal(text.includes("0.88"), false);
  assert.equal(/\d+\s*%/.test(text.replace(GPR_FALLBACK_SENTENCE, "")), false);
});

runTest("media-impact tag is reused inline when mediaImpactEntity is set", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "Official production guidance can reprice crude.",
        commodityImpacts: [{ asset: "USOIL", direction: "volatile", confidence: 0.7 }],
        mediaImpactEntity: "OPEC",
      }),
    }),
  );
  const text = visibleText(html);
  assert.match(text, /Media-Impact tag/);
  assert.match(text, /\[Media-Impact\]/);
  assert.match(text, /OPEC/);
  assert.match(html, /data-testid="media-impact-tag"/);
  assert.equal(/70%|0\.7/.test(text), false);
});

runTest("empty mechanism + empty impacts shows the exact GPR fallback sentence", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: null,
        commodityImpacts: [],
        currencyPairImpacts: [],
      }),
    }),
  );
  const text = visibleText(html);
  assert.match(html, /data-testid="market-impact-gpr-fallback"/);
  assert.equal(text.includes(GPR_FALLBACK_SENTENCE), true);
  assert.equal(text.includes("No direct commodity impact identified"), false);
  assert.equal(/GPR/i.test(text), false);
});

runTest("source confirmation and novelty render only when set, never as N/A", () => {
  const withGate = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        sourceConfirmation: "official",
        novelty: 0.82,
        marketMechanism: "Strait closure raises crude supply risk.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
    }),
  );
  const withGateText = visibleText(withGate);
  assert.match(withGate, /data-testid="market-impact-source-confirmation"/);
  assert.match(withGate, /data-testid="market-impact-novelty"/);
  assert.match(withGateText, /Official statement/);
  assert.match(withGateText, /New development/);
  assert.equal(withGateText.includes("0.82"), false);
  assert.equal(withGateText.includes("official"), false);

  const withoutGate = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        sourceConfirmation: null,
        novelty: null,
        marketMechanism: null,
      }),
    }),
  );
  const withoutGateText = visibleText(withoutGate);
  assert.equal(withoutGate.includes("market-impact-source-confirmation"), false);
  assert.equal(withoutGate.includes("market-impact-novelty"), false);
  assert.equal(withoutGateText.includes("Source confirmation"), false);
  assert.equal(withoutGateText.includes("Novelty"), false);
  assert.equal(withoutGateText.includes("N/A"), false);
});

runTest("magnitude sentence no longer renders inline; sample size moved behind the toggle", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [
            { checkpointHours: 24, medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          ],
        },
      },
    }),
  );
  const text = visibleText(html);
  assert.equal(html.includes('data-testid="market-impact-magnitude"'), false);
  assert.equal(html.includes('data-testid="market-impact-horizon"'), false);
  assert.equal(text.includes("Across 1232 tracked BBR signals"), false);
  assert.match(text, /Method: 1232 tracked BBR signals that listed USOIL, median move measured 24h after the event time\./);
  assert.equal(text.includes(MARKET_IMPACT_DISCLAIMER), true);
  assert.equal(text.includes("Events like this have historically moved"), false);
  assert.equal(text.includes("within 24h"), false);
});

runTest("unchanged-count note renders only when unchangedCount is greater than zero", () => {
  const withUnchanged = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 844 },
          timeHorizonLabel: "multi-day",
        },
      },
    }),
  );
  assert.match(withUnchanged, /data-testid="market-impact-unchanged-note"/);
  assert.match(
    visibleText(withUnchanged),
    /844 other tracked signals had an unchanged recorded price \(a closed market or an unchanged quote\) and are left out\./,
  );

  const withoutUnchanged = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
        },
      },
    }),
  );
  assert.equal(
    withoutUnchanged.includes('data-testid="market-impact-unchanged-note"'),
    false,
  );
});

runTest("historical-pattern chart is collapsed by default behind a toggle, disclaimer stays visible", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [
            { checkpointHours: 24, medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
            { checkpointHours: 48, medianMovePct: 1.4, sampleSize: 900, unchangedCount: 0 },
          ],
        },
      },
    }),
  );
  assert.match(html, /data-testid="market-impact-chart-toggle"/);
  assert.match(html, /data-testid="market-impact-chart"/);
  assert.match(html, /data-testid="market-impact-chart-title"/);
  assert.match(html, /data-testid="market-impact-method-note"/);
  // <details> with no `open` attribute renders collapsed by default.
  assert.equal(/<details(?![^>]*\sopen)[^>]*class="group[^"]*"/.test(html), true);
  const text = visibleText(html);
  assert.match(text, /Typical size of move after similar signals, up or down/);
  assert.match(text, /Method: 1232 tracked BBR signals that listed USOIL/);
  assert.equal(text.includes(MARKET_IMPACT_DISCLAIMER), true);
});

runTest("TASK W6 Part 3: a block with 3 assets shows the method-note sentence once, not three times", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "Sanctions widen across energy and metals exports.",
        commodityImpacts: [
          { asset: "USOIL", direction: "up", confidence: 0.8 },
          { asset: "UKOIL", direction: "up", confidence: 0.75 },
          { asset: "COPPER", direction: "down", confidence: 0.6 },
        ],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [{ checkpointHours: 24, medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 }],
        },
        UKOIL: {
          magnitude: { medianMovePct: 1.1, sampleSize: 900, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [{ checkpointHours: 24, medianMovePct: 1.1, sampleSize: 900, unchangedCount: 0 }],
        },
        COPPER: {
          magnitude: { medianMovePct: 0.5, sampleSize: 400, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [{ checkpointHours: 24, medianMovePct: 0.5, sampleSize: 400, unchangedCount: 0 }],
        },
      },
    }),
  );
  const text = visibleText(html);
  const occurrences = (text.match(/Method: \d+ tracked BBR signals that listed/g) ?? []).length;
  assert.equal(occurrences, 1, `expected the method note exactly once, got ${occurrences}`);
  assert.match(text, /Method: 1232 tracked BBR signals that listed USOIL, median move measured 24h after the event time\./);
  assert.equal((html.match(/data-testid="market-impact-method-note"/g) ?? []).length, 1);
});

runTest("no chart toggle renders when the asset has no checkpoint data", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          checkpoints: [],
        },
      },
    }),
  );
  assert.equal(html.includes('data-testid="market-impact-chart-toggle"'), false);
  assert.equal(html.includes('data-testid="market-impact-chart"'), false);
});

runTest("not-enough-history fallback renders for a non-grain asset with no magnitude entry", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "Sanctions target a shipping route.",
        commodityImpacts: [{ asset: "USDRUB", direction: "down", confidence: 0.6 }],
      }),
      marketImpactMagnitudes: {},
    }),
  );
  const text = visibleText(html);
  assert.equal(html.includes('data-testid="market-impact-magnitude"'), false);
  assert.equal(html.includes('data-testid="market-impact-horizon"'), false);
  assert.match(text, /BBR has not built a history for USDRUB yet\./);
  assert.equal(text.includes("Not enough tracked history"), false);
});

runTest("grain fallback sentence renders for WHEAT/CORN with no magnitude entry, not the generic fallback", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "Export ban on grain shipments.",
        commodityImpacts: [{ asset: "WHEAT", direction: "up", confidence: 0.7 }],
      }),
      marketImpactMagnitudes: {},
    }),
  );
  const text = visibleText(html);
  assert.equal(text.includes(GRAIN_FALLBACK_SENTENCE), true);
  assert.equal(text.includes("Not enough tracked history"), false);
});

runTest("baseline line renders alongside the tracked-signal number; baseline note renders once", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
          baselines: [
            {
              windowHours: MARKET_IMPACT_CHECKPOINT_HOURS,
              medianMovePct: 1.46,
              windowCount: 1204,
              eventRowsMatched: 1232,
              spanDays: 88,
            },
          ],
        },
      },
    }),
  );
  const text = visibleText(html);
  assert.match(html, /data-testid="market-impact-baseline"/);
  assert.match(
    text,
    /For comparison, across 1204 USOIL price windows from the last 88 days \(all windows, including ones that had tracked signals; start hours weighted like the tracked signals\), the price 24 hours later differed by a median of ~1\.46% \(up or down\)\./,
  );
  assert.match(html, /data-testid="market-impact-baseline-note"/);
  assert.equal(text.includes(MARKET_IMPACT_BASELINE_NOTE), true);
  for (const forbidden of [
    "higher",
    "lower",
    "more than",
    "less than",
    "bigger",
    "smaller",
    "unusual",
    "normal",
    "event-free",
  ]) {
    assert.equal(
      text.toLowerCase().includes(forbidden),
      false,
      `forbidden word rendered: ${forbidden}`,
    );
  }
});

runTest("baseline note does not render when no asset has a matching baseline", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        marketMechanism: "OPEC+ output cut tightens crude supply.",
        commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.8 }],
      }),
      marketImpactMagnitudes: {
        USOIL: {
          magnitude: { medianMovePct: 0.97, sampleSize: 1232, unchangedCount: 0 },
          timeHorizonLabel: "multi-day",
        },
      },
    }),
  );
  assert.equal(html.includes('data-testid="market-impact-baseline-note"'), false);
  assert.equal(html.includes('data-testid="market-impact-baseline"'), false);
});

runTest("is_preview shows the calendar note and link", () => {
  const html = renderToStaticMarkup(
    createElement(MarketImpactAssessment, {
      signal: baseSignal({
        isPreview: true,
        marketMechanism: null,
      }),
    }),
  );
  const text = visibleText(html);
  assert.match(html, /data-testid="market-impact-preview-note"/);
  assert.equal(text.includes(PREVIEW_NOTE), true);
  assert.match(html, /href="\/calendar"/);
});

// 2026-11-09 (TASK W-ACCURACY part 5): the real-move line next to a
// predicted-direction chip, once this signal's own outcome exists. Rendered
// with react-dom/client (lib/test-render.ts's linkedom harness, same as
// components/signals/SignalQuickView.test.tsx) per the rendered-test rule —
// everything above this point in the file predates that rule and still uses
// renderToStaticMarkup.
const clientDocument = setupDom();

async function clientRunTest(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    console.log(`✔ ${name}`);
  } catch (err) {
    console.error(`✖ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function ownOutcomeTests() {
  await clientRunTest(
    "own-outcome line renders beside the chip in the exact proposed format, neutral colour",
    async () => {
      const { html, root } = await renderElement(
        clientDocument,
        createElement(MarketImpactAssessment, {
          signal: baseSignal({
            marketMechanism: "Threat to tanker traffic through the Strait of Hormuz.",
            commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.88 }],
          }),
          ownOutcomes: { USOIL: { checkpointHours: 24, actualPctChange: -0.6 } },
        }),
      );
      try {
        const line = clientDocument.querySelector('[data-testid="market-impact-own-outcome"]');
        assert.equal(line?.textContent, "Called up. Market: -0.6% after 24 h.");
        // Neutral colour: the shared muted-text class, not a price-up/down class.
        assert.equal(line?.className.includes("text-muted"), true);
        assert.equal(line?.className.includes("text-price-up"), false);
        assert.equal(line?.className.includes("text-price-down"), false);
        void html;
      } finally {
        await act(async () => {
          root.unmount();
        });
      }
    },
  );

  await clientRunTest("no own-outcome line renders when the outcome does not exist yet", async () => {
    const { html, root } = await renderElement(
      clientDocument,
      createElement(MarketImpactAssessment, {
        signal: baseSignal({
          marketMechanism: "Threat to tanker traffic through the Strait of Hormuz.",
          commodityImpacts: [{ asset: "USOIL", direction: "up", confidence: 0.88 }],
        }),
        ownOutcomes: {},
      }),
    );
    try {
      assert.equal(clientDocument.querySelector('[data-testid="market-impact-own-outcome"]'), null);
      assert.equal(clientVisibleText(html).includes("Called"), false);
    } finally {
      await act(async () => {
        root.unmount();
      });
    }
  });

  await clientRunTest(
    "commodity chip reads 'Assessed', never 'Predicted', and leaks no media-impact caveat text",
    async () => {
      const { html, root } = await renderElement(
        clientDocument,
        createElement(MarketImpactAssessment, {
          signal: baseSignal({
            marketMechanism: "Official production guidance can reprice crude.",
            commodityImpacts: [{ asset: "USOIL", direction: "volatile", confidence: 0.7 }],
            mediaImpactEntity: "OPEC",
          }),
        }),
      );
      try {
        const text = clientVisibleText(html);
        assert.match(text, /Assessed/);
        assert.equal(/Predicted/.test(text), false);
        assert.equal(/is_preview|week ahead/.test(html), false);
      } finally {
        await act(async () => {
          root.unmount();
        });
      }
    },
  );
}

void ownOutcomeTests();
