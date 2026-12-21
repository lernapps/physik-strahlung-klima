// Die Logik von KippAufgabe.vue: Die Kugel der Kipplandschaft liegt zu Beginn in Zustand A (links). Der Regler läuft
// nacheinander über drei Stellungen. In welchem Zustand liegt die Kugel danach? Rein und deterministisch. Die Stellungen
// stehen an einer Skala in der Zeichnung.
import { KIPP_AB, KIPP_AUF, muldeNach, zahl } from "./Strahlung.ts";
import type { Mulde } from "./Strahlung.ts";

export type Art = "rueckwaerts";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** „links“ (Zustand A) oder „rechts“ (Zustand B). */
export type Answer = Mulde;

export interface Task {
  art: Art;
  verlauf: number[];
  richtig: Mulde;
}

/** Acht Verläufe. In sechs liegt die Kugel nicht dort, wo die letzte Stellung allein sie hinsetzen würde. */
const VERLAEUFE: readonly number[][] = [
  [2.5, 9, 4],
  [3, 7, 6],
  [1, 8.5, 3],
  [4, 7.5, 6.5],
  [2.5, 9.5, 4.5],
  [5.5, 7, 6],
  [3, 9, 1],
  [4, 5, 9],
];

export function generate(seed: number, _props?: Props): Task {
  const verlauf = VERLAEUFE[(seed - 1) % VERLAEUFE.length] as number[];
  return { art: "rueckwaerts", verlauf, richtig: muldeNach(verlauf) };
}

export const check = (task: Task, answer: Answer): boolean => answer === task.richtig;
export const solution = (task: Task): Answer => task.richtig;

/** Die Alltagsregel: „Die Kugel folgt dem Regler“: letzte Stellung links von der Mitte heißt A, sonst B. */
export const naiv = (task: Task): Answer =>
  (task.verlauf[task.verlauf.length - 1] as number) < 5 ? "links" : "rechts";

export const wrong = (task: Task): Answer => (task.richtig === "links" ? "rechts" : "links");

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  if (answer === naiv(task))
    return "Du hast nur die letzte Stellung des Reglers beachtet. Die Kugel folgt dem Regler nicht einfach: Sie bleibt in ihrer Mulde, bis diese verschwindet. Prüfe Stellung für Stellung, ob sie dabei jemals die Stelle erreicht hat, an der die Mulde der Kugel verschwindet.";
  return "Gehe die drei Stellungen der Reihe nach durch. Die Kugel wechselt die Mulde erst, wenn ihre Mulde verschwindet, und das passiert nur an einer bestimmten Stellung des Reglers. Vergleiche mit den beiden Stellen, die du auf der Seite ausprobiert hast.";
}

const name = (m: Mulde): string => (m === "links" ? "Zustand A (links)" : "Zustand B (rechts)");

export function angaben(task: Task): string {
  return `Die Kugel liegt zu Beginn in Zustand A (links). Der Regler (0 bis 10) steht nacheinander bei ${task.verlauf.map((v) => zahl(v, 1)).join(", dann ")}. Zur Wahl: Zustand A (links) oder Zustand B (rechts).`;
}

export const show = (answer: Answer, _task?: Task, _props?: Props, _lang?: string): string => name(answer);

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${angaben(task)}`, solution: show(task.richtig) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

const FEHLER = [
  { text: "Gemeint, die Kugel folge dem Regler: Die letzte Stellung entscheidet allein.", antwort: naiv },
];

export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

export const about = {
  task: `Eine Skala von 0 bis 10 mit drei nummerierten Reglerstellungen. Die Kugel beginnt in Zustand A (links); die linke Mulde verschwindet bei ${KIPP_AUF}, die rechte bei ${KIPP_AB}. Das Kind wählt Zustand A oder B für die Kugel nach der dritten Stellung. Nach einer richtigen Antwort läuft der Verlauf in Echtzeit.`,
  answer: "Zustand A oder Zustand B wählen; danach „Prüfen“.",
  correct:
    "Richtig ist der Zustand, den die Kugel nach den drei Stellungen hat: Sie wechselt nur, wenn ihre Mulde verschwindet.",
  mistakes: FEHLER.map((f) => f.text),
};
