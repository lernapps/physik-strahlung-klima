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
} from "./BilanzAufgabe.ts";
import type { Art } from "./BilanzAufgabe.ts";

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

  test(`${art}: der naive Löser liegt auf den meisten Aufgaben falsch`, () => {
    const falsch = seeds.filter((seed) => !check(gen(art, seed), naiv(gen(art, seed)))).length;
    expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
  });

  test(`${art}: die Rückmeldung nennt die Lösung nicht, die Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = gen(art, seed);
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      for (const antwort of [wrong(task), naiv(task)].filter((a) => !check(task, a))) {
        const grund = reason(task, antwort, props(art));
        expect(grund).toBeTruthy();
        if (typeof task.richtig === "number") expect(grund).not.toMatch(/\d/);
        if (art === "lesen" && task.richtig !== "gleich") expect(grund).not.toContain(String(task.richtig));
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

test("lesen: aufgenommen und abgegeben bestimmen die Richtung, die Aufgabentexte nennen keine Zahl", () => {
  for (const seed of seeds) {
    const t = gen("lesen", seed);
    const diff = Number(t.daten["aufgenommen"]) - Number(t.daten["abgabe"]);
    expect(t.richtig).toBe(diff > 0 ? "steigt" : diff < 0 ? "sinkt" : "gleich");
    expect(Number(t.daten["ein"]) - Number(t.daten["zurueck"])).toBe(Number(t.daten["aufgenommen"]));
  }
  expect(new Set(seeds.map((s) => gen("lesen", s).richtig)).size).toBe(3);
});

test("albedo: kleineres Rückstrahlvermögen heißt wärmer, die Optionen sind ähnlich lang, die richtige wechselt den Platz", () => {
  const plaetze = new Set<number>();
  for (const seed of seeds) {
    const t = gen("albedo", seed);
    expect(t.form).toBe(Number(t.daten["nachher"]) < Number(t.daten["vorher"]) ? "waermer" : "kaelter");
    expect((Number(t.daten["nach"]) - Number(t.daten["von"])) * (t.form === "waermer" ? 1 : -1)).toBeGreaterThan(0);
    const laengen = t.optionen.map((o) => o.text.length);
    expect(Math.max(...laengen) - Math.min(...laengen)).toBeLessThan(25);
    plaetze.add(t.optionen.findIndex((o) => o.id === "richtig"));
  }
  expect(plaetze.size).toBeGreaterThan(2);
});

test("verdopplung: das Modell gibt je Verdopplung etwa 3 K, die Antwort stimmt auf einen halben Kelvin mit 3 mal der Zahl der Verdopplungen", () => {
  for (const seed of seeds) {
    const t = gen("verdopplung", seed);
    expect(Math.abs(Number(t.richtig) - 3 * Number(t.daten["schritte"]))).toBeLessThanOrEqual(0.5);
    expect(Number(t.daten["nachher"])).toBeGreaterThanOrEqual(140);
    expect(Number(t.daten["nachher"])).toBeLessThanOrEqual(1120);
  }
});

test("die Zeichnung der Art lesen rendert Pfeile mit Zahlen und Optionen", async () => {
  const { default: BilanzAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(
    createSSRApp(BilanzAufgabe, { ...props("lesen"), seed: 1, checked: false }),
  );
  const t = gen("lesen", 1);
  expect(html).toContain(`>${String(t.daten["abgabe"])}<`);
  expect(html).toContain("zurück");
  expect((html.match(/type="radio"/g) ?? []).length).toBe(3);
});

test("die Zeichnung der Art verdopplung zeigt die Skala in ppm und vorher/nachher", async () => {
  const { default: BilanzAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(
    createSSRApp(BilanzAufgabe, { ...props("verdopplung"), seed: 1, checked: false }),
  );
  for (const w of ["140", "280", "560", "1120", "vorher", "nachher"]) expect(html).toContain(w);
});
