// Die Logik von WaermeAufgabe.vue: Vorhersage der abgestrahlten Leistung, wenn die Temperatur eines Strahlers in K
// steigt. Rein und deterministisch. Die Temperaturen stehen an einer Skala in K, nicht im Aufgabentext.
import { leistung, zahl } from "./Strahlung.ts";

export type Art = "vorhersage";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Wievielmal so viel Leistung: eine Zahl. */
export type Answer = number;

export interface Task {
  art: Art;
  /** Temperatur vorher und nachher in K, und ihr Verhältnis. */
  T1: number;
  T2: number;
  f: number;
  richtig: number;
}

/** Die Verhältnisse nachher zu vorher; jedes kommt gleich oft vor, damit keine feste Zahl (etwa die 16 der Seite) trägt. */
const FAKTOREN = [2, 3, 1.5, 4, 2.5] as const;

/** Temperaturen vorher (Vielfache von 50 K ab 100 K), bei denen auch nachher auf 50 K liegt und höchstens 1500 K ist. */
const VORHER: Record<number, number[]> = Object.fromEntries(
  FAKTOREN.map((f) => [
    f,
    Array.from({ length: 29 }, (_, i) => 100 + i * 50).filter((T1) => (T1 * f) % 50 === 0 && T1 * f <= 1500),
  ]),
);

export function generate(seed: number, _props?: Props): Task {
  const f = FAKTOREN[(seed - 1) % FAKTOREN.length] as number;
  const liste = VORHER[f] as number[];
  const T1 = liste[Math.floor((seed - 1) / FAKTOREN.length) % liste.length] as number;
  return { art: "vorhersage", T1, T2: T1 * f, f, richtig: leistung(T1 * f) / leistung(T1) };
}

export const check = (task: Task, answer: Answer): boolean =>
  typeof answer === "number" && Number.isFinite(answer) && Math.abs(answer - task.richtig) <= 0.01 * task.richtig;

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

/** Weitere Regeln ohne die Seite, für den Test: Quadrat, Kubik, Unterschied in K. */
export const naive: Record<string, (task: Task) => Answer> = {
  "doppelt so heiß, doppelt so viel": naiv,
  Quadrat: (t) => t.f ** 2,
  "hoch drei": (t) => t.f ** 3,
  "Unterschied in K durch 100": (t) => (t.T2 - t.T1) / 100,
};

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  if (answer === task.f)
    return "Du hast die Leistung im gleichen Verhältnis wie die Temperatur wachsen lassen. Die Leistung wächst viel stärker. Probiere es am Regler der Seite: Stelle die Temperatur in K auf das Doppelte und sieh, was die Skala der Leistung tut.";
  if (answer === task.f ** 2)
    return "Mit dem Quadrat wächst eine Fläche, wenn man die Länge ändert. Hier gilt eine andere Regel. Prüfe sie am Regler der Seite, mit der Temperatur in K.";
  if (answer === task.f ** 3)
    return "Das ist noch nicht die Regel. Prüfe am Regler der Seite, um wie viel die Leistung wächst, wenn du die Temperatur in K verdoppelst, und übertrage es.";
  return "Lies an der Skala die Temperatur in K vorher und nachher ab. Wie oft passt die alte in die neue? Dann nimm dieses Verhältnis so oft mit sich selbst mal, wie die Regel im Abschnitt „Strahlung und Temperatur“ sagt.";
}

export function angaben(task: Task): string {
  return `Die Skala in K zeigt zwei Marken: vorher bei ${zahl(task.T1, 0)} K und nachher bei ${zahl(task.T2, 0)} K. Gib den Faktor als Zahl an.`;
}

export const show = (answer: Answer, _task?: Task, _props?: Props, _lang?: string): string =>
  `${zahl(answer, 2)}-mal so viel`;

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
  task: "Ein Strahler wird erhitzt: Auf einer Skala in K stehen zwei Marken, vorher und nachher (Vielfache von 50 K, nachher das 1,5-, 2-, 2,5-, 3- oder 4-Fache). Das Kind gibt als Zahl an, wievielmal so viel Leistung er danach abstrahlt.",
  answer: "Eine Zahl eingeben; danach „Prüfen“. Nach einer richtigen Antwort läuft die Erhitzung in Echtzeit.",
  correct: "Richtig ist das Verhältnis der Leistungen: Das Verhältnis der Temperaturen in K hoch vier.",
  mistakes: FEHLER.map((f) => f.text),
};
