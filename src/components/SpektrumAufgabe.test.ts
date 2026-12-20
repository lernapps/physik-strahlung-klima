import { expect, test } from "vite-plus/test";
import {
  about,
  angaben,
  check,
  describe,
  generate,
  liesZahl,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./SpektrumAufgabe.ts";
import type { Art } from "./SpektrumAufgabe.ts";
import { SENSOREN, erfasst, geraet } from "./Strahlung.ts";
import type { GeraetId } from "./Strahlung.ts";

const ARTEN: Art[] = ["sensor", "messen", "faktor", "energie", "ordnen"];
const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = (art: Art) => ({ art, frage: "Frage?" });
const gen = (art: Art, seed: number) => generate(seed, props(art));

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
        if (typeof task.richtig === "number") {
          const z = String(task.richtig);
          expect(grund).not.toMatch(new RegExp(`(^|\\D)${z.replace(".", "[.,]")}(\\D|$)`));
        }
        if (typeof task.richtig === "string" && task.richtig !== "keiner") {
          const name = SENSOREN.find((s) => s.id === task.richtig)?.name ?? "";
          // der richtige Sensor wird in der Rückmeldung nicht genannt (der falsche darf es)
          if (name !== (SENSOREN.find((s) => s.id === antwort)?.name ?? "")) expect(grund).not.toContain(name);
        }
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

test("sensor: die Lösung folgt aus den Bereichen, jede Quelle hat genau den Sensor der Aufgabe", () => {
  const vier = ["handykamera", "waermebild", "uvkarte", "roentgenfilm"];
  for (const seed of seeds) {
    const t = gen("sensor", seed);
    const quelle = t.marken[0]!;
    const treffer = SENSOREN.filter((s) => vier.includes(s.id)).filter((s) => erfasst(s, quelle.lambda));
    expect(treffer.map((s) => s.id)).toEqual(t.richtig === "keiner" ? [] : [t.richtig]);
    expect(t.optionen).toHaveLength(5);
  }
});

test("sensor: die Reihenfolge der Optionen wechselt, die Namen sind ähnlich lang", () => {
  const ersterPlatz = new Set(seeds.map((s) => gen("sensor", s).optionen[0]!.id));
  expect(ersterPlatz.size).toBeGreaterThan(2);
  const richtigAn = new Set(
    seeds.map((s) => gen("sensor", s).optionen.findIndex((o) => o.id === gen("sensor", s).richtig)),
  );
  expect(richtigAn.size).toBeGreaterThan(2);
  const laengen = gen("sensor", 1).optionen.map((o) => o.name.length);
  expect(Math.max(...laengen) - Math.min(...laengen)).toBeLessThan(10);
});

test("messen: das Lineal reicht für alle Berge, die Wellenlänge liegt auf halben Zentimetern", () => {
  for (const seed of seeds) {
    const t = gen("messen", seed);
    const w = t.welle!;
    expect(w.start + w.zahl * w.laenge).toBeLessThanOrEqual(15);
    expect(w.zahl).toBeGreaterThanOrEqual(2);
    expect((w.laenge * 2) % 1).toBe(0);
    expect(t.richtig).toBe(w.laenge);
  }
});

test("faktor und energie: die Marken liegen auf unbeschrifteten Strichen, der Faktor ist eine Zehnerpotenz ab 100", () => {
  for (const art of ["faktor", "energie"] as Art[])
    for (const seed of seeds) {
      const t = gen(art, seed);
      const [a, b] = t.marken;
      expect(Math.abs(Math.log10(b!.lambda / a!.lambda))).toBeCloseTo(Math.log10(t.richtig as number), 8);
      expect(t.richtig).toBeGreaterThanOrEqual(100);
      for (const marke of t.marken) {
        const d = Math.round(Math.log10(marke.lambda));
        expect([-12, -9, -6, -3, 0, 3]).not.toContain(d);
      }
    }
});

test("ordnen: vier verschiedene Wellenlängen, nach Energie ist es die umgekehrte Reihenfolge der Wellenlänge", () => {
  for (const seed of seeds) {
    const t = gen("ordnen", seed);
    const ids = t.optionen.map((o) => o.id as GeraetId);
    expect(new Set(ids).size).toBe(4);
    const nachLambda = [...ids].sort((x, y) => geraet(y).lambda - geraet(x).lambda);
    const k = String(t.daten["kriterium"]);
    expect(t.richtig).toEqual(k === "lang" || k === "wenig" ? nachLambda : [...nachLambda].reverse());
    expect(new Set(ids.map((id) => geraet(id).lambda)).size).toBe(4);
  }
  expect(new Set(seeds.map((s) => gen("ordnen", s).daten["kriterium"])).size).toBe(4);
});

test("liesZahl liest Komma, Punkt und Tausendertrennung", () => {
  expect(liesZahl("1000")).toBe(1000);
  expect(liesZahl("1.000")).toBe(1000);
  expect(liesZahl("10 000")).toBe(10000);
  expect(liesZahl("0,001")).toBe(0.001);
  expect(liesZahl("2.5")).toBe(2.5);
  expect(liesZahl("")).toBeUndefined();
  expect(liesZahl("abc")).toBeUndefined();
});
