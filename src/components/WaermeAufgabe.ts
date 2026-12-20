// Die Logik von WaermeAufgabe.vue: Vorhersage der abgestrahlten Leistung, wenn die Temperatur eines Strahlers in K
// steigt. Rein und deterministisch. Die Temperaturen stehen an einer Skala in K, nicht im Aufgabentext.
import { leistung, mische, zahl, zufall } from "./Strahlung.ts";

export type Art = "vorhersage";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Wievielmal so viel Leistung: eine der Optionen. */
export type Answer = number;

export interface Task {
  art: Art;
  /** Temperatur vorher und nachher in K, und ihr Verhältnis. */
  T1: number;
  T2: number;
  f: number;
  /** Die vier Optionen in der Reihenfolge der Anzeige. */
  optionen: number[];
  richtig: number;
}

/** Temperaturen vorher und Verhältnisse; nachher höchstens 1500 K. */
const KOMBI: readonly { T1: number; f: number }[] = [200, 300, 400, 500].flatMap((T1) =>
  [2, 3].map((f) => ({ T1, f })),
);

export function generate(seed: number, _props?: Props): Task {
  const next = zufall(seed);
  const k = KOMBI[(seed - 1) % KOMBI.length] as (typeof KOMBI)[number];
  const potenzen = [1, 2, 3, 4].map((n) => k.f ** n);
  return {
    art: "vorhersage",
    T1: k.T1,
    T2: k.T1 * k.f,
    f: k.f,
    optionen: mische(next, potenzen),
    richtig: leistung(k.T1 * k.f) / leistung(k.T1),
  };
}

export const check = (task: Task, answer: Answer): boolean =>
  typeof answer === "number" && Math.abs(answer - task.richtig) < 1e-6;

export const solution = (task: Task): Answer => task.richtig;

/** Typische Fehler: Antwort, die sie geben. Die Texte stehen in about.mistakes. */
const FEHLER = [
  { text: "Proportional gerechnet: doppelt so heiß, doppelt so viel Leistung.", antwort: (t: Task) => t.f },
  { text: "Wie bei einer Fläche gerechnet: die Temperatur zum Quadrat.", antwort: (t: Task) => t.f ** 2 },
  { text: "Wie bei einem Körper gerechnet: die Temperatur hoch drei.", antwort: (t: Task) => t.f ** 3 },
];

/** Die Alltagsregel: „doppelt so heiß heißt doppelt so viel Strahlung“. */
export const naiv = (task: Task): Answer => task.f;

export function wrong(task: Task): Answer {
  return task.f ** 2;
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  if (answer === task.f)
    return "Du hast die Leistung im gleichen Verhältnis wie die Temperatur wachsen lassen. Die Leistung wächst viel stärker. Probiere es am Regler der Seite: Stelle die Temperatur in K auf das Doppelte und sieh, was die Skala der Leistung tut.";
  if (answer === task.f ** 2)
    return "Mit dem Quadrat wächst eine Fläche, wenn man die Länge ändert. Hier gilt eine andere Regel. Prüfe sie am Regler der Seite, mit der Temperatur in K.";
  if (answer === task.f ** 3)
    return "Das ist noch nicht die Regel. Prüfe am Regler der Seite, um wie viel die Leistung wächst, wenn du die Temperatur in K verdoppelst, und übertrage es.";
  return "Lies an der Skala die Temperatur in K vorher und nachher ab. Wie oft passt die alte in die neue? Dann gilt die Regel der Seite für die Leistung.";
}

export function angaben(task: Task): string {
  return `Die Skala in K zeigt zwei Marken: vorher bei ${zahl(task.T1, 0)} K und nachher bei ${zahl(task.T2, 0)} K. Zur Wahl stehen: ${task.optionen.map((n) => `${zahl(n, 0)}-mal so viel`).join(", ")}.`;
}

export const show = (answer: Answer, _task?: Task, _props?: Props, _lang?: string): string =>
  `${zahl(answer, 0)}-mal so viel`;

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${angaben(task)}`, solution: show(task.richtig) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

export const about = {
  task: "Ein Strahler wird erhitzt: Auf einer Skala in K stehen zwei Marken, vorher und nachher (Vielfache von 100 K, nachher das Doppelte oder Dreifache). Das Kind wählt aus vier Optionen, wievielmal so viel Leistung er danach abstrahlt.",
  answer:
    "Eine der vier Optionen wählen; danach „Prüfen“. Nach einer richtigen Antwort läuft die Erhitzung in Echtzeit.",
  correct: "Richtig ist das Verhältnis der Leistungen: Das Verhältnis der Temperaturen in K hoch vier.",
  mistakes: FEHLER.map((f) => f.text),
};
