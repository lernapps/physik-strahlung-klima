// Gemeinsame Prüfung der naiven Löser (Runde 2): Jede Strategie ohne die Seite liegt auf mindestens 70 % der 67 Seeds
// falsch. Strategien sind die Alltagsregel (`naiv`), weitere Regeln der Komponente und jede feste Antwort (immer
// dieselbe Option). Eine Aufgabe mit nur zwei Antworten kann das für feste Antworten nicht schaffen; sie nennt die
// Ausnahme mit `zweiAntworten` und begründet sie im Laientest-Bericht.
import { expect, test } from "vite-plus/test";

export const SEEDS = Array.from({ length: 67 }, (_, i) => i + 1);
export const SCHWELLE = 0.7;

/** Anteil der Seeds, auf denen die Strategie falsch liegt. */
export function anteilFalsch<T, A>(gen: (seed: number) => T, check: (t: T, a: A) => boolean, f: (t: T) => A): number {
  return SEEDS.filter((s) => !check(gen(s), f(gen(s)))).length / SEEDS.length;
}

/** Ein Test je Strategie. `feste`: jede Antwort, die man immer geben könnte (Optionen). */
export function pruefeNaiv<T, A>(
  name: string,
  gen: (seed: number) => T,
  check: (t: T, a: A) => boolean,
  strategien: Record<string, (t: T) => A>,
  feste: readonly A[] = [],
): void {
  const alle: Record<string, (t: T) => A> = { ...strategien };
  for (const a of feste) alle[`immer ${JSON.stringify(a)}`] = () => a;
  for (const [regel, f] of Object.entries(alle))
    test(`${name}: naive Strategie „${regel}“ liegt auf mindestens 70 % falsch`, () => {
      expect(anteilFalsch(gen, check, f)).toBeGreaterThanOrEqual(SCHWELLE);
    });
}

/** Wie viele verschiedene Aufgaben die Seeds 1 bis 67 geben (nach dem Schlüssel der Aufgabe). */
export const verschiedene = <T>(gen: (seed: number) => T, schluessel: (t: T) => string): number =>
  new Set(SEEDS.map((s) => schluessel(gen(s)))).size;
