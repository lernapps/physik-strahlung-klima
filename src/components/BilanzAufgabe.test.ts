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
  naive,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./BilanzAufgabe.ts";
import type { Art } from "./BilanzAufgabe.ts";
import { SONNE } from "./Strahlung.ts";
import { pruefeNaiv } from "../../test/naivPruefung.ts";

const ARTEN: Art[] = ["lesen", "albedo", "verdopplung"];
const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = (art: Art) => ({ art, frage: "Frage?" });
const gen = (art: Art, seed: number) => generate(seed, props(art));

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./BilanzAufgabe" + ".vue";

for (const art of ARTEN) {
  test(`${art}: die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(gen(art, seed)).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(check(task, Number.NaN)).toBe(false);
    }
  });

  test(`${art}: die Rückmeldung nennt die Lösung nicht, die Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      for (const antwort of [wrong(task), naiv(task)].filter((a) => !check(task, a))) {
        const grund = reason(task, antwort, props(art));
        expect(grund).toBeTruthy();
        if (typeof task.richtig === "number") expect(grund).not.toMatch(/\d/);
      }
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      expect(m.some((a) => a !== undefined)).toBe(true);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain("Frage?");
      expect(describe(task, props(art), "de").task).toContain(angaben(task));
      expect(show(solution(task), task).length).toBeGreaterThan(0);
    }
  });
}

// Naive Strategien ohne die Seite, je mindestens 70 % falsch; feste Zahlen der Seite eingeschlossen
for (const art of ARTEN)
  pruefeNaiv(art, (s) => gen(art, s), check, naive[art], art === "verdopplung" ? [3, -3, 6] : [0, 238, 340]);

test("lesen: Überschuss = Sonne · (1 − Albedo) − Abgabe, ein Viertel ohne Überschuss, mindestens 67 Aufgaben", () => {
  for (const seed of seeds) {
    const t = gen("lesen", seed);
    expect(t.richtig).toBe(Math.round(SONNE * (1 - Number(t.daten["albedo"]))) - Number(t.daten["abgabe"]));
    expect(Number(t.daten["ein"]) - Number(t.daten["zurueck"])).toBe(Number(t.daten["aufgenommen"]));
  }
  const viele = Array.from({ length: 400 }, (_, i) => i + 1);
  expect(new Set(viele.map((s) => JSON.stringify(gen("lesen", s).daten))).size).toBeGreaterThanOrEqual(67);
});

test("albedo: Abgabe im neuen Gleichgewicht = Sonne · (1 − Albedo nachher), beide Richtungen, mindestens 67 Paare", () => {
  for (const seed of seeds) {
    const t = gen("albedo", seed);
    expect(t.richtig).toBe(Math.round(SONNE * (1 - Number(t.daten["nachher"]))));
    expect((Number(t.daten["nach"]) - Number(t.daten["von"])) * (t.form === "waermer" ? 1 : -1)).toBeGreaterThan(0);
  }
  expect(new Set(seeds.map((s) => gen("albedo", s).form)).size).toBe(2);
  const viele = Array.from({ length: 400 }, (_, i) => i + 1);
  expect(new Set(viele.map((s) => JSON.stringify(gen("albedo", s).daten))).size).toBeGreaterThanOrEqual(67);
});

test("verdopplung: das Modell gibt je Verdopplung etwa 3 K, die Antwort stimmt auf einen halben Kelvin mit 3 mal der Zahl der Verdopplungen", () => {
  for (const seed of seeds) {
    const t = gen("verdopplung", seed);
    expect(Math.abs(Number(t.richtig) - 3 * Number(t.daten["schritte"]))).toBeLessThanOrEqual(0.5);
    expect(Number(t.daten["nachher"])).toBeGreaterThanOrEqual(140);
    expect(Number(t.daten["nachher"])).toBeLessThanOrEqual(1120);
  }
});

test("die Zeichnung der Art lesen rendert Pfeile mit Zahlen und ein Zahlenfeld", async () => {
  const { default: BilanzAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(
    createSSRApp(BilanzAufgabe, { ...props("lesen"), seed: 1, checked: false }),
  );
  const t = gen("lesen", 1);
  expect(html).toContain(`>${String(t.daten["abgabe"])}<`);
  expect(html).toContain("zurück");
  expect(html).toContain('inputmode="decimal"');
  expect(html).not.toContain('type="radio"');
});

test("die Zeichnung der Art verdopplung zeigt die Skala in ppm und vorher/nachher", async () => {
  const { default: BilanzAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(
    createSSRApp(BilanzAufgabe, { ...props("verdopplung"), seed: 1, checked: false }),
  );
  for (const w of ["140", "280", "560", "1120", "vorher", "nachher"]) expect(html).toContain(w);
});
