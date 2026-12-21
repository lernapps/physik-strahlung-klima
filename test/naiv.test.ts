// Naiver Löser je generated-Block: rechnet nach Alltagsregeln, ohne die Seite zu kennen. Auf den meisten Aufgaben
// muss er falsch liegen, sonst ist der Bereich der Werte zu leicht (Regel exercise-needs-the-page).
// Jeder generated-Block der App braucht hier einen Eintrag; ein Block ohne Eintrag lässt den Test fehlschlagen.
import { parse } from "yaml";
import { expect, test } from "vite-plus/test";
import { generate } from "../node_modules/@lernapps/app-templates/runtime/explainer/generated/values.ts";
import { Fraction } from "../node_modules/@lernapps/app-templates/runtime/explainer/fraction.ts";

import type { Naiv, NaivEintrag, Wert } from "./naiv/typ.ts";

// Der naive Löser je Block steht in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser; Dateien mit `_` am
// Anfang zählen nicht). Die Alltagsregel, die er anwendet, steht als Kommentar daneben.
// @ts-expect-error -- vp check kennt import.meta.glob nicht; Vite ersetzt den Aufruf beim Testlauf
const dateien = import.meta.glob(["./naiv/*.ts", "!./naiv/_*.ts", "!./naiv/typ.ts"], {
  eager: true,
  import: "default",
}) as Record<string, Record<string, NaivEintrag>>;
const NAIV: Record<string, NaivEintrag> = Object.assign({}, ...Object.values(dateien));

import { SCHWELLE, SEEDS } from "./naivPruefung.ts";

// @ts-expect-error -- vp check kennt import.meta.glob nicht; Vite ersetzt den Aufruf beim Testlauf
const yamlDateien = import.meta.glob("../src/**/*.yaml", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

function einfach(w: unknown): Wert {
  if (w instanceof Fraction) return w.toNumber();
  if (Array.isArray(w)) return w.map(einfach);
  if (w !== null && typeof w === "object")
    return Object.fromEntries(Object.entries(w).map(([k, x]) => [k, einfach(x)]));
  return w as Wert;
}
function bloecke(knoten: unknown, into: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(knoten)) knoten.forEach((k) => bloecke(k, into));
  else if (knoten !== null && typeof knoten === "object") {
    const o = knoten as Record<string, unknown>;
    if (o.type === "generated") into.push(o);
    Object.values(o).forEach((k) => bloecke(k, into));
  }
  return into;
}

const daten: Record<string, Record<string, unknown>[]> = {};
const seiten: unknown[] = [];
for (const [pfad, text] of Object.entries(yamlDateien)) {
  if (pfad.includes("/src/data/")) daten[pfad.replace(/^.*\//, "").replace(".yaml", "")] = parse(text);
  else seiten.push(parse(text));
}
const alle = bloecke(seiten);

test("jeder generated-Block hat einen naiven Löser", () => {
  expect(alle.map((b) => b.id as string).filter((id) => !(id in NAIV))).toEqual([]);
});

/** Die Zahlen, die der Aufgabentext zeigt, in seiner Reihenfolge (Platzhalter `{{p.a}}`); Lösungsfelder zählen nicht. */
function gezeigteZahlen(block: Record<string, unknown>, w: Record<string, Wert>): number[] {
  const text = String((block.task as { text: unknown }).text);
  return [...text.matchAll(/\{\{([\w.]+)\}\}/g)].flatMap((m) => {
    let x: Wert | undefined = w;
    for (const teil of (m[1] as string).split("."))
      x = x !== null && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, Wert>)[teil] : undefined;
    return typeof x === "number" ? [x] : [];
  });
}

/** Die Strategien eines Blocks: seine Alltagsregeln, dazu feste Antworten (bei Auswahl) oder größte und erste Zahl. */
function strategien(block: Record<string, unknown>, eintrag: NaivEintrag): Record<string, Naiv> {
  const s: Record<string, Naiv> = typeof eintrag === "function" ? { Alltagsregel: eintrag } : { ...eintrag };
  const compare = (block.answer as { compare: unknown }).compare as { choice?: unknown };
  if (Array.isArray(compare.choice)) for (const c of compare.choice) s[`immer ${String(c)}`] = () => c as Wert;
  else if ((compare as unknown) !== "order") {
    s["größte Zahl"] = (w) => Math.max(...gezeigteZahlen(block, w));
    s["erste Zahl"] = (w) => gezeigteZahlen(block, w)[0] ?? 0;
  }
  return s;
}

/** Eine Zahl gilt als richtig wie im Block: innerhalb seiner Toleranz, sonst auf ein Tausendstel genau. */
function gleich(block: Record<string, unknown>, a: Wert, b: Wert): boolean {
  if (typeof a !== "number" || typeof b !== "number") return JSON.stringify(a) === JSON.stringify(b);
  const zahl = ((block.answer as { compare: unknown }).compare as { number?: { tolerance?: number } }).number;
  return Math.abs(a - b) <= Math.max(1e-9, zahl?.tolerance ?? 0, Math.abs(b) * 1e-3);
}

for (const block of alle) {
  const eintrag = NAIV[block.id as string];
  if (eintrag === undefined) continue;
  for (const [regel, naiv] of Object.entries(strategien(block, eintrag)))
    test(`naiver Löser „${regel}“ liegt bei ${String(block.id)} meistens falsch`, () => {
      let falsch = 0;
      for (const seed of SEEDS) {
        const task = generate(
          block as unknown as Parameters<typeof generate>[0],
          seed,
          daten as unknown as Parameters<typeof generate>[2],
        );
        const richtig = einfach(task.answer);
        const werte = einfach(task.values) as Record<string, Wert>;
        if (!gleich(block, naiv(werte), richtig)) falsch++;
      }
      expect(falsch / SEEDS.length).toBeGreaterThanOrEqual(SCHWELLE);
    });
}

test("jeder generated-Block hat einen Bestand von mindestens 67 verschiedenen Aufgaben (400 Seeds)", () => {
  const knapp: string[] = [];
  for (const block of alle) {
    const texte = new Set(
      Array.from({ length: 400 }, (_, i) => i + 1).map((seed) =>
        JSON.stringify(
          einfach(
            generate(
              block as unknown as Parameters<typeof generate>[0],
              seed,
              daten as unknown as Parameters<typeof generate>[2],
            ).values,
          ),
        ),
      ),
    );
    if (texte.size < 67) knapp.push(`${String(block.id)}: ${texte.size}`);
  }
  expect(knapp).toEqual([]);
});
