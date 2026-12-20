import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { KIPP_MS, bahn, dauerBahn, kugelBei, ruhelage } from "./Strahlung.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Kipplandschaft" + ".vue";
const render = async (props: Record<string, unknown>): Promise<string> => {
  const { default: Kipplandschaft } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Kipplandschaft, props));
};

test("die Landschaft zeigt zwei Zustände, die Kugel und den Regler", async () => {
  const html = await render({ name: "Kippen", regler: 5, stellbar: true });
  expect(html).toContain("Zustand A");
  expect(html).toContain("Zustand B");
  expect(html).toContain("<circle");
  expect(html).toContain('type="range"');
});

test("bei Reglerstellung 5 liegt die Kugel links, wenn sie links beginnt, und rechts, wenn sie rechts beginnt", async () => {
  expect(await render({ name: "Kippen", regler: 5 })).toContain("Zustand A (links)");
  expect(await render({ name: "Kippen", regler: 5, rechts: true })).toContain("Zustand B (rechts)");
});

test("Echtzeit: das Kippen dauert so lange, wie die Bahn es verlangt, und die Kugel steht am Ende still", () => {
  const b = bahn(ruhelage("links", 7), 9);
  const dauer = dauerBahn(b);
  expect(dauer).toBeGreaterThan(1000);
  expect(dauer).toBeLessThan(15000);
  // bei der Hälfte der Zeit ist die Kugel noch nicht am Ziel, am Ende ist sie dort
  expect(kugelBei(b, dauer / 2)).not.toBe(b[b.length - 1]);
  expect(kugelBei(b, dauer)).toBe(b[b.length - 1]);
  expect(kugelBei(b, dauer + 5000)).toBe(b[b.length - 1]);
  // eine Modellzeiteinheit sind KIPP_MS ms
  expect(KIPP_MS).toBe(500);
});
