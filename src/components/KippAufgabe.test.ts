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
} from "./KippAufgabe.ts";
import { KIPP_AB, KIPP_AUF, bahn } from "./Strahlung.ts";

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

test("der naive Löser („die Kugel folgt dem Regler“) liegt auf den meisten Aufgaben falsch", () => {
  const falsch = seeds.filter((s) => !check(generate(s, props), naiv(generate(s, props)))).length;
  expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
});

test("die Lösung stimmt mit der Rechnung der Landschaft überein: Die Kugel rollt über die Zeit, nicht schneller", () => {
  for (const seed of seeds) {
    const t = generate(seed, props);
    let x = -1;
    for (const r of t.verlauf) {
      const b = bahn(x, r);
      x = b[b.length - 1] as number;
    }
    expect(x < 0 ? "links" : "rechts").toBe(t.richtig);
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

test("die Anzeige rendert die Skala mit drei Stellungen und zwei Optionen, ohne die Landschaft", async () => {
  const { default: KippAufgabe } = await import(/* @vite-ignore */ datei);
  const html: string = await renderToString(createSSRApp(KippAufgabe, { ...props, seed: 1, checked: false }));
  expect(html).toContain("Wo liegt die Kugel");
  expect((html.match(/type="radio"/g) ?? []).length).toBe(2);
  expect((html.match(/<circle/g) ?? []).length).toBe(3);
  expect(html).not.toContain("Die Kipplandschaft");
});
