import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { ALBEDO0, RUNDEN, RUNDE_MS, fluesse, gleichgewicht, temperaturBei } from "./Strahlung.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Strahlungsbilanz" + ".vue";
const render = async (props: Record<string, unknown>): Promise<string> => {
  const { default: Strahlungsbilanz } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Strahlungsbilanz, props));
};

test("ohne Lufthülle: Pfeile Sonne, zurück, Erde; 340 und 102 W/m², Temperatur um −18 °C", async () => {
  const html = await render({ name: "Erde", luft: false });
  expect(html).toContain(">340<");
  expect(html).toContain(">102<");
  expect(html).toContain("-18");
  expect(html).not.toContain("Lufthülle</text>");
});

test("mit Lufthülle: Gegenstrahlung und Temperatur um 14 °C (13,7) bei 280 ppm", async () => {
  const html = await render({ name: "Erde", luft: true, ppm: 280, stellbar: ["ppm"] });
  expect(html).toContain("Luft ↓");
  expect(html).toContain("Lufthülle");
  expect(html).toContain("280 ppm");
  expect(html).toMatch(/13,\d °C/);
});

test("in Aufgaben stehen keine Zahlen unter den Pfeilen", async () => {
  const html = await render({ name: "Erde", luft: false, ohneWerte: true });
  expect(html).not.toContain(">340<");
  expect(html).not.toContain("Zahlen in W/m²");
});

test("Echtzeit: nach einer Änderung läuft die Erde sechs Runden zu 2 s ins neue Gleichgewicht", () => {
  const alt = gleichgewicht({ albedo: ALBEDO0, luft: false, ppm: 280 });
  const neu = gleichgewicht({ albedo: 0.4, luft: false, ppm: 280 });
  expect(neu).toBeLessThan(alt);
  // nach einer Runde ist die Hälfte des Wegs geschafft, nach sechs Runden bis auf 2 %
  expect(temperaturBei(alt, neu, RUNDE_MS)).toBeCloseTo((alt + neu) / 2, 8);
  expect(Math.abs(temperaturBei(alt, neu, RUNDEN * RUNDE_MS) - neu)).toBeLessThan(0.02 * Math.abs(alt - neu));
  // vor Ablauf der Runde ist die Erde nie am Ziel
  expect(temperaturBei(alt, neu, RUNDE_MS - 1)).toBeGreaterThan((alt + neu) / 2);
});

test("auf dem Weg ins Gleichgewicht gibt die Erde weniger ab, als sie aufnimmt, und gleicht dann aus", () => {
  const l = { albedo: 0.3, luft: false, ppm: 280 };
  const kalt = fluesse(l, gleichgewicht(l) - 5);
  expect(kalt.allAus).toBeLessThan(kalt.aufgenommen);
  const gleich = fluesse(l, gleichgewicht(l));
  expect(gleich.allAus).toBeCloseTo(gleich.aufgenommen, 6);
});
