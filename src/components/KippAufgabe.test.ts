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
} from "./KippAufgabe.ts";
import { KIPP_AB, KIPP_AUF, bahn } from "./Strahlung.ts";
import { pruefeNaiv } from "../../test/naivPruefung.ts";

const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = { art: "rueckwaerts" as const, frage: "Frage?" };

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./KippAufgabe" + ".vue";

test("die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest", () => {
  for (const seed of seeds) {
    const task = generate(seed, props);
    expect(generate(seed, props)).toEqual(task);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(task.verlauf).toHaveLength(3);
  }
});

// Jede Regel ohne die Seite und jede feste Folge der Zustände liegt auf mindestens 70 % falsch
const A = "links" as const;
const B = "rechts" as const;
const folgen = [A, B].flatMap((x) => [A, B].flatMap((y) => [A, B].map((z) => [x, y, z])));
pruefeNaiv("Kugel", (s) => generate(s, props), check, naive, folgen);

test("mindestens 67 verschiedene Verläufe", () => {
  const viele = Array.from({ length: 400 }, (_, i) => i + 1);
  expect(new Set(viele.map((s) => generate(s, props).verlauf.join())).size).toBeGreaterThanOrEqual(67);
});

test("die Lösung stimmt mit der Rechnung der Landschaft überein: Die Kugel rollt über die Zeit, nicht schneller", () => {
  for (const seed of seeds) {
    const t = generate(seed, props);
    let x = -1;
    t.verlauf.forEach((r, i) => {
      const b = bahn(x, r);
      x = b[b.length - 1] as number;
      expect(x < 0 ? "links" : "rechts").toBe(t.richtig[i]);
    });
    for (const r of t.verlauf) {
      // keine Stellung liegt genau auf einer Schwelle
      expect(r).not.toBe(KIPP_AUF);
      expect(r).not.toBe(KIPP_AB);
    }
  }
});

test("die Rückmeldung nennt die Lösung nicht, die Tutor-Tabelle passt zur Prüfung", () => {
  for (const seed of seeds) {
    const task = generate(seed, props);
    expect(reason(task, solution(task), props)).toBeUndefined();
    for (const a of [wrong(task), naiv(task)].filter((x) => !check(task, x))) {
      const grund = reason(task, a, props);
      expect(grund).toBeTruthy();
      expect(grund).not.toMatch(/Zustand [AB]/);
    }
    for (const platz of template(props, "de").match(/\{(\w+)\}/g) ?? [])
      expect(params(task, props, "de")).toHaveProperty(platz.slice(1, -1));
    const m = mistakes(task, props);
    expect(m).toHaveLength(about.mistakes.length);
    for (const a of m) if (a !== undefined) expect(check(task, a)).toBe(false);
    expect(describe(task, props, "de").task).toContain(angaben(task));
    expect(show(solution(task), task)).toContain("Zustand");
  }
});

test("die Anzeige rendert die Skala mit drei Stellungen und je Stellung zwei Optionen, ohne die Landschaft", async () => {
  const { default: KippAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(createSSRApp(KippAufgabe, { ...props, seed: 1, checked: false }));
  expect(html).toContain("Wo liegt die Kugel");
  expect((html.match(/type="radio"/g) ?? []).length).toBe(6);
  expect((html.match(/<circle/g) ?? []).length).toBe(3);
  expect(html).not.toContain("Die Kipplandschaft");
});
