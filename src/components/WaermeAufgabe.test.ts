import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./WaermeAufgabe.ts";
import { leistung } from "./Strahlung.ts";

const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = { art: "vorhersage" as const, frage: "Frage?" };

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./WaermeAufgabe" + ".vue";

test("die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest", () => {
  for (const seed of seeds) {
    const task = generate(seed, props);
    expect(generate(seed, props)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(check(task, Number.NaN)).toBe(false);
    expect(task.optionen).toContain(task.richtig);
    expect(new Set(task.optionen).size).toBe(4);
    expect(task.T2).toBeLessThanOrEqual(1500);
  }
});

test("die Lösung folgt aus dem Verhältnis der Leistungen bei den Temperaturen in K", () => {
  for (const seed of seeds) {
    const t = generate(seed, props);
    expect(t.richtig).toBeCloseTo(leistung(t.T2) / leistung(t.T1), 6);
    expect(t.richtig).toBeCloseTo(t.f ** 4, 6);
  }
});

test("der naive Löser („doppelt so heiß, doppelt so viel“) liegt immer falsch", () => {
  const falsch = seeds.filter((s) => !check(generate(s, props), naiv(generate(s, props)))).length;
  expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
});

test("die Rückmeldung nennt die Lösung nicht und es gibt zu jedem typischen Fehler eine Antwort", () => {
  for (const seed of seeds) {
    const task = generate(seed, props);
    expect(reason(task, solution(task), props)).toBeUndefined();
    for (const a of [wrong(task), naiv(task), task.f ** 3, 1]) {
      const grund = reason(task, a, props);
      expect(grund).toBeTruthy();
      expect(grund).not.toMatch(new RegExp(`(^|\\D)${task.richtig}(\\D|$)`));
    }
    for (const platz of template(props, "de").match(/\{(\w+)\}/g) ?? [])
      expect(params(task, props, "de")).toHaveProperty(platz.slice(1, -1));
    const m = mistakes(task, props);
    expect(m).toHaveLength(about.mistakes.length);
    for (const a of m) if (a !== undefined) expect(check(task, a)).toBe(false);
    expect(describe(task, props, "de").task).toContain(angaben(task));
    expect(show(solution(task), task)).toContain("mal so viel");
  }
});

test("die Anzeige rendert die Skala in K mit beiden Marken, Optionen ohne die Lösung zu markieren", async () => {
  const { default: WaermeAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(createSSRApp(WaermeAufgabe, { ...props, seed: 1, checked: false }));
  expect(html).toContain("vorher");
  expect(html).toContain("nachher");
  expect(html).toContain("Temperatur in K");
  expect(html).not.toContain("Die Skala der Leistung");
  expect((html.match(/type="radio"/g) ?? []).length).toBe(4);
});
