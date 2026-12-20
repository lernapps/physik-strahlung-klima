import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Waermestrahler" + ".vue";
const render = async (props: Record<string, unknown>): Promise<string> => {
  const { default: Waermestrahler } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Waermestrahler, props));
};

test("der Strahler zeigt Temperatur in K und °C, Leistung und stärkste Wellenlänge als Zeiger und Zahl", async () => {
  const html = await render({ name: "Strahler", T: 310, stellbar: true, koerper: true });
  expect(html).toContain("310 K = 37 °C");
  expect(html).toContain("524 W/m²");
  expect(html).toContain("9,35 µm");
  expect(html).toContain('type="range"');
  for (const k of ["Eiswürfel", "Mensch", "Herdplatte", "Glühfaden", "Sonne"]) expect(html).toContain(k);
});

test("die Sonne strahlt im sichtbaren Bereich am stärksten", async () => {
  const html = await render({ name: "Strahler", T: 5800 });
  expect(html).toContain("500 nm");
  expect(html).toContain("sichtbar");
});

test("in Aufgaben stehen keine Zahlen neben den Zeigern", async () => {
  const html = await render({ name: "Strahler", T: 600, ohneWerte: true });
  expect(html).not.toContain("W/m² </text>");
  expect(html).not.toContain("Stärkste Strahlung bei 4");
  expect(html).not.toContain("Temperatur: 600");
});
