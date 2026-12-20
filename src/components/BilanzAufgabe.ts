// Die Logik von BilanzAufgabe.vue. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Drei Arten:
// „lesen“ (Pfeile der Bilanz lesen: wird die Erde wärmer oder kälter), „albedo“ (Vorhersage mit Begründung, wenn sich das
// Rückstrahlvermögen ändert) und „verdopplung“ (Vorhersage der Erwärmung, wenn sich der CO₂-Gehalt ändert).
// Die Zahlen stehen in der Zeichnung, nicht im Aufgabentext.
import { PPM0, SONNE, gleichgewicht, mische, rund, zahl, zufall } from "./Strahlung.ts";

export type Art = "lesen" | "albedo" | "verdopplung";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Eine Option-Id (lesen, albedo) oder eine Zahl in K (verdopplung). */
export type Answer = string | number;

export interface Option {
  id: string;
  text: string;
}

export interface Task {
  art: Art;
  form: string;
  optionen: Option[];
  richtig: Answer;
  toleranz: number;
  /** Zahlen der Zeichnung und Zusatzangaben für Rückmeldung und Tutor. */
  daten: Record<string, number | string>;
}

// ---------------------------------------------------------------------------------------------------------------
// Pfeile lesen: aufgenommen = Sonne − zurück, abgegeben = Wert am Pfeil „Erde“

type Richtung = "steigt" | "sinkt" | "gleich";
const LESEN_OPTIONEN: Option[] = [
  { id: "steigt", text: "Sie steigt." },
  { id: "sinkt", text: "Sie sinkt." },
  { id: "gleich", text: "Sie bleibt gleich." },
];

/** Drei von zwölf steigen, sechs sinken, drei bleiben gleich: „die Sonne scheint, also wird es wärmer“ löst nur ein Viertel. */
const LESEN: readonly { albedo: number; d: number; wohin: Richtung }[] = [
  { albedo: 0.2, d: 20, wohin: "sinkt" },
  { albedo: 0.3, d: 10, wohin: "steigt" },
  { albedo: 0.4, d: 20, wohin: "sinkt" },
  { albedo: 0.3, d: 0, wohin: "gleich" },
  { albedo: 0.4, d: 10, wohin: "sinkt" },
  { albedo: 0.2, d: 30, wohin: "steigt" },
  { albedo: 0.3, d: 30, wohin: "sinkt" },
  { albedo: 0.2, d: 0, wohin: "gleich" },
  { albedo: 0.4, d: 30, wohin: "sinkt" },
  { albedo: 0.4, d: 20, wohin: "steigt" },
  { albedo: 0.3, d: 20, wohin: "sinkt" },
  { albedo: 0.4, d: 0, wohin: "gleich" },
];

function lesenAufgabe(seed: number): Task {
  const next = zufall(seed);
  const e = LESEN[(seed - 1) % LESEN.length] as (typeof LESEN)[number];
  const aufgenommen = rund(SONNE * (1 - e.albedo), 0);
  // steigt: die Erde gibt weniger ab, als sie aufnimmt; sinkt: mehr
  const abgabe = e.wohin === "steigt" ? aufgenommen - e.d : e.wohin === "sinkt" ? aufgenommen + e.d : aufgenommen;
  return {
    art: "lesen",
    form: e.wohin,
    optionen: mische(next, LESEN_OPTIONEN),
    richtig: e.wohin,
    toleranz: 0,
    daten: { ein: SONNE, albedo: e.albedo, zurueck: rund(SONNE * e.albedo, 0), aufgenommen, abgabe },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Vorhersage bei Änderung der Albedo

const ALBEDO_PAARE: readonly [number, number][] = [
  [0.3, 0.2],
  [0.3, 0.4],
  [0.4, 0.3],
  [0.2, 0.35],
  [0.35, 0.25],
  [0.25, 0.4],
  [0.3, 0.15],
  [0.45, 0.3],
];

function albedoOptionen(waermer: boolean): Option[] {
  const x = waermer ? "Wärmer" : "Kälter";
  const y = waermer ? "Kälter" : "Wärmer";
  const mehr = waermer ? "mehr" : "weniger";
  const weniger = waermer ? "weniger" : "mehr";
  return [
    { id: "richtig", text: `${x}: Die Erde nimmt ${mehr} auf, als sie abgibt, bis beides wieder gleich ist.` },
    { id: "umgekehrt", text: `${y}: Die Erde nimmt ${weniger} auf, als sie abgibt, bis beides wieder gleich ist.` },
    { id: "gleich", text: "Gleich: Die Sonne strahlt gleich stark, darum bleibt die Temperatur gleich." },
    { id: "endlos", text: `${x}: Die Erde bleibt im Ungleichgewicht, die Temperatur ändert sich immer weiter.` },
    { id: "ursache", text: `${x}: Die Erde gibt ${mehr} ab, als sie aufnimmt, bis beides wieder gleich ist.` },
  ];
}

function albedoAufgabe(seed: number): Task {
  const next = zufall(seed);
  const [vorher, nachher] = ALBEDO_PAARE[(seed - 1) % ALBEDO_PAARE.length] as [number, number];
  const waermer = nachher < vorher;
  return {
    art: "albedo",
    form: waermer ? "waermer" : "kaelter",
    optionen: mische(next, albedoOptionen(waermer)),
    richtig: "richtig",
    toleranz: 0,
    daten: {
      vorher,
      nachher,
      von: rund(gleichgewicht({ albedo: vorher, luft: false, ppm: PPM0 }) - 273.15, 1),
      nach: rund(gleichgewicht({ albedo: nachher, luft: false, ppm: PPM0 }) - 273.15, 1),
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Vorhersage bei Änderung des CO₂-Gehalts

/** Vorher in ppm und der Faktor; nachher liegt zwischen 140 und 1120 ppm. Der Faktor 2 kommt in zwei von acht vor. */
const PPM_PAARE: readonly [number, number][] = [
  [280, 2],
  [140, 4],
  [140, 8],
  [560, 0.5],
  [1120, 0.25],
  [280, 4],
  [1120, 0.5],
  [140, 2],
];

function verdopplungAufgabe(seed: number): Task {
  const [vorher, f] = PPM_PAARE[(seed - 1) % PPM_PAARE.length] as [number, number];
  const nachher = vorher * f;
  const dT =
    gleichgewicht({ albedo: 0.3, luft: true, ppm: nachher }) - gleichgewicht({ albedo: 0.3, luft: true, ppm: vorher });
  return {
    art: "verdopplung",
    form: `${f}`,
    optionen: [],
    richtig: rund(dT, 1),
    toleranz: 0.5,
    daten: { vorher, nachher, f, schritte: Math.log2(f) },
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "lesen") {
    case "albedo":
      return albedoAufgabe(seed);
    case "verdopplung":
      return verdopplungAufgabe(seed);
    default:
      return lesenAufgabe(seed);
  }
}

export function check(task: Task, answer: Answer): boolean {
  if (typeof answer === "string") return answer === task.richtig;
  if (typeof task.richtig !== "number" || !Number.isFinite(answer)) return false;
  return Math.abs(answer - task.richtig) <= task.toleranz + 1e-9;
}

export const solution = (task: Task): Answer => task.richtig;

const num = (t: Task, k: string): number => Number(t.daten[k]);

/** Die Erwärmung je Verdopplung, wie die Seite sie nennt: gerundet 3 K. */
const JE_VERDOPPLUNG = 3;

interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => Answer;
}
const FEHLER: Fehler[] = [
  { art: "lesen", text: "Nur die Sonne beachtet: Sie scheint, also wird es wärmer.", antwort: () => "steigt" },
  { art: "lesen", text: "Nur die Abgabe beachtet: Die Erde strahlt, also wird sie kälter.", antwort: () => "sinkt" },
  {
    art: "albedo",
    text: "Gemeint, eine hellere Fläche nehme mehr Sonne auf, und umgekehrt.",
    antwort: () => "umgekehrt",
  },
  {
    art: "albedo",
    text: "Ursache und Wirkung vertauscht: Die Erde wird nicht wärmer, weil sie mehr abgibt, sondern gibt mehr ab, weil sie wärmer wird.",
    antwort: () => "ursache",
  },
  { art: "albedo", text: "Gemeint, die Sonne sei gleich, also bleibe die Temperatur gleich.", antwort: () => "gleich" },
  {
    art: "albedo",
    text: "Gemeint, die Erde gleiche nie aus, die Temperatur ändere sich immer weiter.",
    antwort: () => "endlos",
  },
  {
    art: "verdopplung",
    text: "Proportional gerechnet: doppelt so viel CO₂, doppelt so viel Erwärmung, vierfach vierfach.",
    antwort: (t) => rund(JE_VERDOPPLUNG * (num(t, "f") - 1), 1),
  },
  {
    art: "verdopplung",
    text: "Das Vorzeichen vertauscht: Bei weniger CO₂ wird es nicht wärmer.",
    antwort: (t) => -Number(t.richtig),
  },
];

/** Die Alltagsregel: „die Sonne scheint, also wird es wärmer“; „hell nimmt mehr auf“; „doppelt so viel, doppelt so warm“. */
export function naiv(task: Task): Answer {
  switch (task.art) {
    case "lesen":
      return "steigt";
    case "albedo":
      return "gleich";
    default:
      return rund(JE_VERDOPPLUNG * (num(task, "f") - 1), 1);
  }
}

export function wrong(task: Task): Answer {
  const n = naiv(task);
  if (!check(task, n)) return n;
  if (task.art === "lesen") return "sinkt";
  if (task.art === "albedo") return "gleich";
  return Number(task.richtig) + 5;
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  switch (task.art) {
    case "lesen":
      return answer === "steigt"
        ? "Du hast nur beachtet, dass die Sonne scheint. Rechne: Das Rückstrahlvermögen sagt, welcher Anteil zurückgeworfen wird. Wie viel nimmt die Erde dann auf, und wie viel gibt sie ab? Vergleiche beide Zahlen."
        : answer === "sinkt"
          ? "Du hast vielleicht nur die Abgabe beachtet. Entscheidend ist der Unterschied: Wie viel nimmt die Erde auf (der Rest nach dem Zurückwerfen), und wie viel gibt sie ab? Vergleiche beide Zahlen."
          : "Rechne nach: Wie viel nimmt die Erde nach dem Zurückwerfen auf, und wie viel gibt sie ab? Nur wenn beide Zahlen gleich sind, bleibt die Temperatur gleich.";
    case "albedo":
      if (answer === "ursache")
        return "Aufnahme und Abgabe sind Ursache und Folge: Zuerst ändert sich, wie viel die Erde aufnimmt, dann wird sie wärmer oder kälter, und erst danach ändert sich, wie viel sie abgibt. Prüfe, welche Größe sich zuerst ändert.";
      return answer === "umgekehrt"
        ? "Das Rückstrahlvermögen sagt, wie viel zurückgeworfen wird, nicht wie viel aufgenommen wird. Aufgenommen wird der Rest. Lies an der Skala ab, ob die Albedo steigt oder sinkt."
        : answer === "gleich"
          ? "Die Sonne strahlt gleich, aber die Erde nimmt nicht mehr gleich viel davon auf, wenn sich das Rückstrahlvermögen ändert. Vergleiche Aufnahme und Abgabe."
          : "Die Temperatur ändert sich nicht ewig: Wird mehr abgestrahlt, steigt auch die Abgabe, bis beides gleich ist. Wie ändert sich die Abgabe, wenn die Erde wärmer wird?";
    default: {
      if (typeof answer === "number" && Math.abs(answer + Number(task.richtig)) < 0.05)
        return "Das Vorzeichen stimmt nicht: Steigt der CO₂-Gehalt, wird es wärmer, sinkt er, wird es kälter.";
      if (typeof answer === "number" && Math.abs(answer - rund(JE_VERDOPPLUNG * (num(task, "f") - 1), 1)) < 0.05)
        return "Du hast wie bei einer Geraden gerechnet. Die Erwärmung hängt nicht von der Zahl der ppm ab, sondern davon, wie oft sich der CO₂-Gehalt verdoppelt oder halbiert hat. Lies an der Skala ab, wie viele Schritte es sind.";
      return "Zähle an der Skala, wie oft sich der CO₂-Gehalt verdoppelt (oder halbiert) hat. Jede Verdopplung bringt dieselbe Erwärmung, nämlich die auf der Seite genannte. Beachte das Vorzeichen.";
    }
  }
}

export function angaben(task: Task): string {
  switch (task.art) {
    case "lesen":
      return `Die Zeichnung zeigt: Sonne ${num(task, "ein")} W/m², Rückstrahlvermögen ${zahl(num(task, "albedo"), 2)}, Erde (abgegeben) ${num(task, "abgabe")} W/m². Zur Wahl: ${task.optionen.map((o) => o.text).join(" ")}`;
    case "albedo":
      return `Die Skala zeigt das Rückstrahlvermögen vorher ${zahl(num(task, "vorher") * 100, 0)} % und nachher ${zahl(num(task, "nachher") * 100, 0)} %. Zur Wahl: ${task.optionen.map((o) => o.text).join(" ")}`;
    default:
      return `Die Skala zeigt den CO₂-Gehalt vorher bei ${zahl(num(task, "vorher"), 0)} ppm und nachher bei ${zahl(num(task, "nachher"), 0)} ppm. Gib die Änderung der Temperatur in K an.`;
  }
}

export function show(answer: Answer, task?: Task, _props?: Props, _lang?: string): string {
  if (typeof answer === "string") return task?.optionen.find((o) => o.id === answer)?.text ?? answer;
  return `${zahl(answer, 1)} K`;
}

export function frageText(task: Task, props: Props): string {
  return task.art === "verdopplung" ? `${props.frage} Gib die Änderung in K an, mit Vorzeichen.` : props.frage;
}

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${frageText(task, props)} ${angaben(task)}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    if (f.art !== task.art) return undefined;
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

const ABOUT: Record<Art, string> = {
  lesen:
    "Eine Zeichnung der Erde mit Pfeilen: Sonne in W/m², Rückstrahlvermögen als Zahl, abgegeben in W/m². Das Kind wählt, ob die Temperatur der Erde steigt, sinkt oder gleich bleibt.",
  albedo:
    "Eine Skala des Rückstrahlvermögens mit den Marken vorher und nachher. Das Kind wählt aus vier Aussagen mit Begründung. Nach einer richtigen Antwort läuft die Erwärmung oder Abkühlung in Echtzeit.",
  verdopplung:
    "Eine Skala des CO₂-Gehalts mit den Marken vorher und nachher. Das Kind gibt die Änderung der Temperatur im Gleichgewicht in K an, mit Vorzeichen. Nach einer richtigen Antwort läuft die Änderung in Echtzeit.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer:
    "Je nach Aufgabe: eine Option wählen oder eine Zahl in K eingeben (Komma oder Punkt, mit Vorzeichen); danach „Prüfen“.",
  correct:
    "Richtig ist: aufgenommen größer als abgegeben heißt wärmer, kleiner heißt kälter, gleich heißt gleich; bei der Albedo die Richtung mit der Begründung „mehr oder weniger aufgenommen als abgegeben“; beim CO₂ die Zahl der Verdopplungen mal die Erwärmung je Verdopplung, auf einen halben Kelvin genau.",
  mistakes: FEHLER.map((f) => f.text),
};
