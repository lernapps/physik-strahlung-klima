import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { BAENDER } from "./Strahlung.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Spektrum" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Spektrum } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Spektrum, props));
};

test("ohne Maßstab: alle Bereiche stehen in der Liste, das Fenster des Auges ist benannt", async () => {
  const html = await render({ name: "Bereiche", art: "baender", geraete: ["fernbedienung", "mensch"] });
  for (const b of BAENDER) expect(html).toContain(b.name);
  expect(html).toContain("Fenster des Auges");
  expect(html).toContain("TV-Fernbedienung");
});

test("ohne Maßstab: ein zugeschalteter Sensor sagt, was er erfasst und was nicht", async () => {
  const html = await render({
    name: "Bereiche",
    art: "baender",
    geraete: ["fernbedienung", "mensch"],
    sensoren: ["handykamera", "waermebild"],
    an: ["handykamera"],
  });
  expect(html).toContain("TV-Fernbedienung – erfasst");
  expect(html).toContain("Mensch (Körperwärme) – nicht erfasst");
});

test("Skala: Zehnerstriche mit Beschriftung von 1 pm bis 1 km, Marken mit Zahl und Einheit", async () => {
  const html = await render({ name: "Skala", art: "skala", geraete: ["fernbedienung", "zahnarzt"] });
  for (const t of ["1 pm", "1 nm", "1 µm", "1 mm", "1 m", "1 km"]) expect(html).toContain(t);
  expect(html).toContain("940 nm");
  expect(html).toContain("20 pm");
  expect(html).toContain("<svg");
});

test("Skala: in Aufgaben stehen die Marken ohne Zahl, man liest sie ab", async () => {
  const html = await render({
    name: "Skala",
    art: "skala",
    marken: [
      { name: "Strahlung A", lambda: 1e-8 },
      { name: "Strahlung B", lambda: 1e-5 },
    ],
    ohneWert: true,
  });
  expect(html).toContain("Strahlung A");
  expect(html).not.toContain("10 nm</text>");
  expect(html).not.toContain("10 µm</text>");
});

test("Wellenbild mit Lineal: Berge als Punkte, Zahlen in cm", async () => {
  const html = await render({ name: "Welle", art: "welle", welle: { laenge: 2, start: 1, zahl: 3 } });
  expect((html.match(/<circle/g) ?? []).length).toBe(6);
  expect(html).toContain(">cm<");
});

test("Regler: Bereich und Wellenlänge stehen als Text, das Wellenbild ist als nicht maßstäblich benannt", async () => {
  const html = await render({ name: "Skala", art: "skala", regler: true });
  expect(html).toContain("Bereich:");
  expect(html).toContain("nicht maßstäblich");
  expect(html).toContain('type="range"');
});
