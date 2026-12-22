// Die Logik von KippAufgabe.vue: Die Kugel der Kipplandschaft liegt zu Beginn in Zustand A (links). Der Regler läuft
// nacheinander über drei Stellungen. In welchem Zustand liegt die Kugel nach jeder Stellung? Rein und deterministisch.
// Die Stellungen stehen an einer Skala in der Zeichnung.
import { KIPP_AB, KIPP_AUF, muldeNach, wahl, zahl, zufall } from "./Strahlung.ts";
import type { Mulde } from "./Strahlung.ts";

export type Art = "rueckwaerts";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Der Zustand nach jeder der drei Stellungen: „links“ (Zustand A) oder „rechts“ (Zustand B). */
export type Answer = Mulde[];

export interface Task {
  art: Art;
  verlauf: number[];
  richtig: Mulde[];
}

/** Die Zustände nach jeder Stellung. */
export const zustaende = (verlauf: readonly number[]): Mulde[] =>
  verlauf.map((_, i) => muldeNach(verlauf.slice(0, i + 1)));

/** Die Alltagsregel: „Die Kugel folgt dem Regler“: links von der Mitte Zustand A, sonst B. */
export const naiv = (task: Task): Answer => task.verlauf.map((r) => (r < 5 ? "links" : "rechts"));

const A: Mulde = "links";
const B: Mulde = "rechts";
/** Die acht Folgen der Zustände, je eine Nummer von acht: Keine feste Antwort trifft mehr als ein Achtel. */
const MUSTER: readonly Mulde[][] = [
  [A, A, A],
  [A, B, B],
  [B, B, A],
  [A, A, B],
  [B, A, A],
  [A, B, A],
  [B, B, B],
  [B, A, B],
];

/** Stellungen auf halben Einheiten, nie genau auf einer Kipp-Stelle. */
const STELLUNGEN = Array.from({ length: 19 }, (_, i) => 0.5 + i * 0.5).filter((r) => r !== KIPP_AUF && r !== KIPP_AB);

/** Eine Stellung, die von `vorher` nach `nachher` führt. `falle`: eine, bei der die Alltagsregel danebenliegt. */
function stellung(next: () => number, vorher: Mulde, nachher: Mulde, falle: boolean, ueber: number): number {
  const passt = STELLUNGEN.filter((r) => {
    if (vorher === nachher) {
      const bleibt = vorher === A ? r < KIPP_AUF : r > KIPP_AB;
      const daneben = vorher === A ? r >= 5 : r < 5;
      // bleibt die Kugel in B ohne Falle, steht der Regler noch höher als beim Kippen: Nicht die größte Stellung kippt
      return bleibt && (falle ? daneben : vorher === A || r > ueber);
    }
    return vorher === A ? r > KIPP_AUF && r < 9.5 : r < KIPP_AB;
  });
  return wahl(next, passt);
}

export function generate(seed: number, _props?: Props): Task {
  const next = zufall(seed);
  const muster = MUSTER[(seed - 1) % MUSTER.length] as Mulde[];
  // Wo die Kugel bleibt, liegt die erste Stellung dieser Art im Bereich zwischen den Kipp-Stellen auf der „falschen“ Seite
  let falleGesetzt = false;
  const verlauf: number[] = [];
  let m: Mulde = A;
  let gekippt = 0;
  for (const ziel of muster) {
    const falle = !falleGesetzt && m === ziel;
    if (falle) falleGesetzt = true;
    const r = stellung(next, m, ziel, falle, gekippt);
    if (m === A && ziel === B) gekippt = r;
    verlauf.push(r);
    m = ziel;
  }
  return { art: "rueckwaerts", verlauf, richtig: zustaende(verlauf) };
}

export const check = (task: Task, answer: Answer): boolean =>
  Array.isArray(answer) && answer.length === task.richtig.length && answer.every((a, i) => a === task.richtig[i]);
export const solution = (task: Task): Answer => task.richtig;

export const wrong = (task: Task): Answer => {
  const n = naiv(task);
  return check(task, n) ? task.richtig.map((m) => (m === A ? B : A)) : n;
};

/** Weitere Regeln ohne die Seite, für den Test. */
export const naive: Record<string, (task: Task) => Answer> = {
  "folgt dem Regler": naiv,
  "bleibt immer in A": () => [A, A, A],
  "kippt bei der größten Stellung und bleibt": (t) => {
    const g = t.verlauf.indexOf(Math.max(...t.verlauf));
    return t.verlauf.map((_, i) => (i >= g && (t.verlauf[g] as number) > 5 ? B : A));
  },
};

const name = (m: Mulde): string => (m === A ? "Zustand A (links)" : "Zustand B (rechts)");

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  if (!Array.isArray(answer) || answer.length !== 3) return "Wähle für jede der drei Stellungen einen Zustand.";
  const erste = answer.findIndex((a, i) => a !== task.richtig[i]);
  if (answer.every((a, i) => a === (naiv(task)[i] as Mulde)))
    return "Du hast die Kugel dem Regler folgen lassen. Sie bleibt aber in ihrer Mulde, bis diese verschwindet. Prüfe Stellung für Stellung: Verschwindet bei dieser Stellung die Mulde, in der die Kugel gerade liegt?";
  return `Prüfe Stellung ${erste + 1} noch einmal. Wo lag die Kugel davor, und verschwindet ihre Mulde bei dieser Stellung? Die Stellen, an denen eine Mulde verschwindet, hast du am Regler der Seite ausprobiert.`;
}

export function angaben(task: Task): string {
  return `Die Kugel liegt zu Beginn in Zustand A (links). Der Regler (0 bis 10) steht nacheinander bei ${task.verlauf.map((v) => zahl(v, 1)).join(", dann ")}. Für jede Stellung zur Wahl: Zustand A (links) oder Zustand B (rechts).`;
}

export const show = (answer: Answer, _task?: Task, _props?: Props, _lang?: string): string =>
  Array.isArray(answer) ? answer.map((m, i) => `nach ${i + 1}: ${name(m)}`).join("; ") : String(answer);

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${angaben(task)}`, solution: show(task.richtig) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

const FEHLER = [
  { text: "Gemeint, die Kugel folge dem Regler: links von der Mitte Zustand A, rechts Zustand B.", antwort: naiv },
  { text: "Gemeint, die Kugel komme nie aus Zustand A heraus.", antwort: (): Answer => [A, A, A] },
];

export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

export const about = {
  task: `Eine Skala von 0 bis 10 mit drei nummerierten Reglerstellungen. Die Kugel beginnt in Zustand A (links); die linke Mulde verschwindet bei ${KIPP_AUF}, die rechte bei ${KIPP_AB}. Das Kind wählt für jede Stellung, in welchem Zustand die Kugel danach liegt. Nach einer richtigen Antwort läuft der Verlauf in Echtzeit.`,
  answer: "Für jede der drei Stellungen Zustand A oder Zustand B wählen; danach „Prüfen“.",
  correct:
    "Richtig ist für jede Stellung der Zustand, den die Kugel dann hat: Sie wechselt nur, wenn ihre Mulde verschwindet.",
  mistakes: FEHLER.map((f) => f.text),
};
