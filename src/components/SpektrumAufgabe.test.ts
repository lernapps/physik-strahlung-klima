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
import { SENSOREN, geraet, zeile } from "./Strahlung.ts";
import type { BandId, GeraetId } from "./Strahlung.ts";
import { pruefeNaiv, verschiedene } from "../../test/naivPruefung.ts";

const ARTEN: Art[] = ["sensor", "quelle", "messen", "faktor", "energie", "ordnen"];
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

// Naive Strategien ohne die Seite, je mindestens 70 % falsch
const g = (art: Art) => (seed: number) => gen(art, seed);
pruefeNaiv("sensor", g("sensor"), check, { naiv }, ["handykamera", "waermebild", "uvkarte", "roentgenfilm", "keiner"]);
pruefeNaiv("quelle", g("quelle"), check, { naiv }, ["1", "2", "3", "4"]);
pruefeNaiv("messen", g("messen"), check, {
  naiv,
  "Abstand zum Nachbarpunkt": (t) => t.welle!.laenge / 2,
  "Lage des ersten Bergs": (t) => t.welle!.start,
});
pruefeNaiv("faktor", g("faktor"), check, { naiv, "zehn mal Striche": (t) => 10 * Number(t.daten["k"]) });
pruefeNaiv("energie", g("energie"), check, { naiv, "Striche gezählt": (t) => Number(t.daten["k"]) });
pruefeNaiv("ordnen", g("ordnen"), check, { naiv, "wie angezeigt": (t) => t.optionen.map((o) => o.id) });

test("sensor, messen, ordnen: mindestens 67 verschiedene Aufgaben", () => {
  const viele = Array.from({ length: 400 }, (_, i) => i + 1);
  expect(new Set(viele.map((s) => JSON.stringify(gen("sensor", s)))).size).toBeGreaterThanOrEqual(67);
  expect(new Set(viele.map((s) => JSON.stringify(gen("quelle", s)))).size).toBeGreaterThanOrEqual(67);
  expect(verschiedene(g("messen"), (t) => JSON.stringify(t.welle))).toBeGreaterThanOrEqual(67);
  expect(verschiedene(g("ordnen"), (t) => JSON.stringify(t.optionen))).toBeGreaterThanOrEqual(60);
});

test("sensor: die Lösung folgt aus der Tabelle der Seite, die Leiste nennt den Bereich nicht", () => {
  const vier = ["handykamera", "waermebild", "uvkarte", "roentgenfilm"];
  for (const seed of seeds) {
    const t = gen("sensor", seed);
    const band = t.daten["band"] as BandId;
    const treffer = SENSOREN.filter((s) => vier.includes(s.id) && s.baender.includes(band)).map((s) => s.id);
    expect(treffer).toEqual(t.richtig === "keiner" ? [] : [t.richtig]);
    expect(t.marken[0]!.name).toBe("Strahlung X");
    expect(t.optionen).toHaveLength(5);
  }
});

test("quelle: genau eine der vier Strahlungen liegt im Bereich des Sensors, die richtige Nummer wechselt", () => {
  for (const seed of seeds) {
    const t = gen("quelle", seed);
    const baender = String(t.daten["baender"]).split(",") as BandId[];
    expect(new Set(baender).size).toBe(4);
    const s = SENSOREN.find((x) => x.name === t.daten["sensor"])!;
    const treffer = baender.map((b, i) => (s.baender.includes(b) ? String(i + 1) : "")).filter((x) => x !== "");
    expect(treffer).toEqual([t.richtig]);
    expect(baender.map(zeile).every((z) => z >= 0)).toBe(true);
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
    expect((w.start * 4) % 1).toBe(0);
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
  expect(liesZahl("+6")).toBe(6);
  expect(liesZahl("\u22122")).toBe(-2);
  expect(liesZahl("238 W/m²")).toBe(238);
  expect(liesZahl("6,3 K")).toBe(6.3);
  expect(liesZahl("1000 mal")).toBe(1000);
});
