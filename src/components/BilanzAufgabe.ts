// Die Logik von BilanzAufgabe.vue. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Drei Arten:
// „lesen“ (Pfeile der Bilanz lesen: wird die Erde wärmer oder kälter), „albedo“ (Vorhersage mit Begründung, wenn sich das
// Rückstrahlvermögen ändert) und „verdopplung“ (Vorhersage der Erwärmung, wenn sich der CO₂-Gehalt ändert).
// Die Zahlen stehen in der Zeichnung, nicht im Aufgabentext.
import { PPM0, SONNE, gleichgewicht, rund, wahl, zahl, zufall } from "./Strahlung.ts";

export type Art = "lesen" | "albedo" | "verdopplung";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Eine Zahl: W/m² (lesen, albedo) oder K (verdopplung). Texte aus älteren Ständen gelten als falsch. */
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
// Pfeile lesen: aufgenommen = Sonne · (1 − Albedo), abgegeben = Wert am Pfeil „Erde“. Gefragt ist der Überschuss
// aufgenommen − abgegeben in W/m² (negativ, wenn die Erde mehr abgibt).

/** Vorzeichen des Überschusses je Nummer, im Takt von 8: drei mehr, drei weniger, zwei gleich (0 trifft ein Viertel). */
const LESEN_TAKT = [1, -1, 0, 1, -1, 1, -1, 0] as const;
const LESEN_ALBEDO = [0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45];
const LESEN_D = [5, 10, 15, 20, 25, 30, 35, 40];

function lesenAufgabe(seed: number): Task {
  const next = zufall(seed);
  const vz = LESEN_TAKT[(seed - 1) % LESEN_TAKT.length] as number;
  const albedo = wahl(next, LESEN_ALBEDO);
  const d = vz * wahl(next, LESEN_D);
  const aufgenommen = rund(SONNE * (1 - albedo), 0);
  const abgabe = aufgenommen - d;
  return {
    art: "lesen",
    form: vz > 0 ? "mehr" : vz < 0 ? "weniger" : "gleich",
    optionen: [],
    richtig: d,
    toleranz: 1,
    daten: { ein: SONNE, albedo, zurueck: rund(SONNE * albedo, 0), aufgenommen, abgabe },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Vorhersage bei Änderung der Albedo: Wie viel gibt die Erde im neuen Gleichgewicht ab? (= Sonne · (1 − Albedo nachher))

/** Paare vorher → nachher auf der Skala in Schritten von 5 %, mindestens 10 % auseinander, beide Richtungen. */
const ALBEDO_PAARE: readonly [number, number][] = Array.from({ length: 14 }, (_, i) => 0.05 + i * 0.05).flatMap((v) =>
  Array.from({ length: 14 }, (_, k) => 0.05 + k * 0.05)
    .filter((n) => Math.abs(n - v) >= 0.099 && Math.abs(n - v) <= 0.251)
    .map((n): [number, number] => [rund(v, 2), rund(n, 2)]),
);

function albedoAufgabe(seed: number): Task {
  const next = zufall(seed);
  const [vorher, nachher] = ALBEDO_PAARE[
    (seed - 1 + Math.floor(next() * ALBEDO_PAARE.length)) % ALBEDO_PAARE.length
  ] as [number, number];
  return {
    art: "albedo",
    form: nachher < vorher ? "waermer" : "kaelter",
    optionen: [],
    richtig: rund(SONNE * (1 - nachher), 0),
    toleranz: 4,
    daten: {
      vorher,
      nachher,
      abgabeVorher: rund(SONNE * (1 - vorher), 0),
      von: rund(gleichgewicht({ albedo: vorher, luft: false, ppm: PPM0 }) - 273.15, 1),
      nach: rund(gleichgewicht({ albedo: nachher, luft: false, ppm: PPM0 }) - 273.15, 1),
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Vorhersage bei Änderung des CO₂-Gehalts

/** Alle Paare auf den Marken 140, 280, 560 und 1120 ppm: Der Faktor 2 kommt in drei von zwölf vor. */
const MARKEN = [140, 280, 560, 1120];
const PPM_PAARE: readonly [number, number][] = MARKEN.flatMap((v) =>
  MARKEN.filter((n) => n !== v).map((n): [number, number] => [v, n / v]),
);

function verdopplungAufgabe(seed: number): Task {
  const [vorher, f] = PPM_PAARE[(seed * 5) % PPM_PAARE.length] as [number, number];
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
  {
    art: "lesen",
    text: "Das Zurückwerfen vergessen: die ganze Sonne als Aufnahme genommen.",
    antwort: (t) => num(t, "ein") - num(t, "abgabe"),
  },
  {
    art: "lesen",
    text: "Das Vorzeichen vertauscht: abgegeben minus aufgenommen gerechnet.",
    antwort: (t) => -Number(t.richtig),
  },
  {
    art: "lesen",
    text: "Das Rückstrahlvermögen als aufgenommenen Anteil genommen.",
    antwort: (t) => rund(num(t, "ein") * num(t, "albedo"), 0) - num(t, "abgabe"),
  },
  {
    art: "albedo",
    text: "Gemeint, die Abgabe bleibe wie vorher, weil die Sonne gleich stark strahlt.",
    antwort: (t) => num(t, "abgabeVorher"),
  },
  {
    art: "albedo",
    text: "Gemeint, im Gleichgewicht gebe die Erde so viel ab, wie die Sonne einstrahlt.",
    antwort: (t) => num(t, "ein"),
  },
  {
    art: "albedo",
    text: "Das Rückstrahlvermögen als aufgenommenen Anteil genommen.",
    antwort: (t) => rund(SONNE * num(t, "nachher"), 0),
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

/** Die Alltagsregel: „was die Sonne schickt, nimmt die Erde auf“; „gleiche Sonne, gleiche Abgabe“; „doppelt so viel, doppelt so warm“. */
export function naiv(task: Task): Answer {
  switch (task.art) {
    case "lesen":
      return num(task, "ein") - num(task, "abgabe");
    case "albedo":
      return num(task, "abgabeVorher");
    default:
      return rund(JE_VERDOPPLUNG * (num(task, "f") - 1), 1);
  }
}

/** Weitere Regeln ohne die Seite, für den Test: je Art die typischen Fehler und feste Zahlen. */
export const naive: Record<Art, Record<string, (t: Task) => Answer>> = {
  lesen: {
    "ganze Sonne aufgenommen": naiv,
    "Albedo als Aufnahme": (t) => rund(num(t, "ein") * num(t, "albedo"), 0) - num(t, "abgabe"),
    "Abgabe minus Sonne": (t) => num(t, "abgabe") - num(t, "ein"),
  },
  albedo: {
    "Abgabe wie vorher": naiv,
    "Abgabe wie die Sonne": (t) => num(t, "ein"),
    "Albedo als Aufnahme": (t) => rund(SONNE * num(t, "nachher"), 0),
  },
  verdopplung: {
    proportional: naiv,
    "drei K mal Faktor": (t) => 3 * num(t, "f"),
  },
};

export function wrong(task: Task): Answer {
  const n = naiv(task);
  if (!check(task, n)) return n;
  return Number(task.richtig) + 50;
}

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  switch (task.art) {
    case "lesen": {
      if (typeof answer !== "number") return "Gib eine Zahl in W/m² an, mit Minus, wenn die Erde mehr abgibt.";
      if (Math.abs(answer - (num(task, "ein") - num(task, "abgabe"))) <= 1)
        return "Du hast die ganze Strahlung der Sonne als aufgenommen gezählt. Ein Teil wird zurückgeworfen: Das Rückstrahlvermögen sagt, welcher Anteil. Rechne zuerst aus, wie viel die Erde aufnimmt.";
      if (Math.abs(answer + Number(task.richtig)) <= 1 && Number(task.richtig) !== 0)
        return "Gefragt ist aufgenommen minus abgegeben, in dieser Reihenfolge. Rechne beide Zahlen aus und ziehe die Abgabe von der Aufnahme ab.";
      return "Rechne in zwei Schritten: Aufgenommen wird Sonne mal (1 − Rückstrahlvermögen). Davon ziehst du ab, was die Erde abgibt.";
    }
    case "albedo": {
      if (typeof answer !== "number") return "Gib eine Zahl in W/m² an.";
      if (Math.abs(answer - num(task, "abgabeVorher")) <= task.toleranz)
        return "Die Sonne strahlt gleich, aber die Erde nimmt mit dem neuen Rückstrahlvermögen nicht mehr gleich viel auf. Im neuen Gleichgewicht gibt sie ab, was sie dann aufnimmt.";
      if (Math.abs(answer - num(task, "ein")) <= task.toleranz)
        return "Ein Teil der Sonnenstrahlung wird zurückgeworfen und kommt gar nicht in die Bilanz. Im Gleichgewicht gibt die Erde nur ab, was sie aufnimmt.";
      return "Lies das Rückstrahlvermögen „nachher“ an der Skala ab. Im Gleichgewicht gibt die Erde so viel ab, wie sie aufnimmt: Sonne mal (1 − Rückstrahlvermögen), mit 340 W/m² für die Sonne.";
    }
    default: {
      if (typeof answer === "number" && Math.abs(answer + Number(task.richtig)) < 0.05)
        return "Lies an der Skala ab, ob der CO₂-Gehalt von „vorher“ nach „nachher“ steigt oder sinkt. Mehr CO₂ hält mehr Wärmestrahlung zurück, weniger CO₂ weniger: Daraus folgt das Vorzeichen.";
      if (typeof answer === "number" && Math.abs(answer - rund(JE_VERDOPPLUNG * (num(task, "f") - 1), 1)) < 0.05)
        return "Du hast wie bei einer Geraden gerechnet. Die Erwärmung hängt nicht von der Zahl der ppm ab, sondern davon, wie oft sich der CO₂-Gehalt verdoppelt oder halbiert hat. Lies an der Skala ab, wie viele Schritte es sind.";
      return "Zähle an der Skala, wie oft sich der CO₂-Gehalt verdoppelt (oder halbiert) hat. Jede Verdopplung bringt dieselbe Erwärmung, nämlich die auf der Seite genannte. Beachte das Vorzeichen.";
    }
  }
}

export function angaben(task: Task): string {
  switch (task.art) {
    case "lesen":
      return `Die Zeichnung zeigt: Sonne ${num(task, "ein")} W/m², Rückstrahlvermögen ${zahl(num(task, "albedo"), 2)}, Erde (abgegeben) ${num(task, "abgabe")} W/m². Gib an, um wie viel W/m² die Erde mehr aufnimmt, als sie abgibt.`;
    case "albedo":
      return `Die Skala zeigt das Rückstrahlvermögen vorher ${zahl(num(task, "vorher") * 100, 0)} % und nachher ${zahl(num(task, "nachher") * 100, 0)} %. Gib an, wie viel W/m² die Erde im neuen Gleichgewicht abgibt.`;
    default:
      return `Die Skala zeigt den CO₂-Gehalt vorher bei ${zahl(num(task, "vorher"), 0)} ppm und nachher bei ${zahl(num(task, "nachher"), 0)} ppm. Gib die Änderung der Temperatur in K an.`;
  }
}

export function show(answer: Answer, task?: Task, _props?: Props, _lang?: string): string {
  if (typeof answer === "string") return answer;
  return task?.art === "verdopplung" ? `${zahl(answer, 1)} K` : `${zahl(answer, 0)} W/m²`;
}

export function frageText(task: Task, props: Props): string {
  if (task.art === "verdopplung") return `${props.frage} Gib die Änderung in K an, mit Vorzeichen.`;
  if (task.art === "lesen") return `${props.frage} Gib die Zahl in W/m² an, mit Minus, wenn die Erde mehr abgibt.`;
  return `${props.frage} Gib die Zahl in W/m² an.`;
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
    "Eine Zeichnung der Erde mit Pfeilen: Sonne in W/m², Rückstrahlvermögen als Zahl, abgegeben in W/m². Das Kind rechnet aus, um wie viel W/m² die Erde mehr aufnimmt, als sie abgibt (negativ, wenn weniger).",
  albedo:
    "Eine Skala des Rückstrahlvermögens mit den Marken vorher und nachher. Das Kind sagt vorher, wie viel W/m² die Erde im neuen Gleichgewicht abgibt. Nach einer richtigen Antwort läuft die Erwärmung oder Abkühlung in Echtzeit.",
  verdopplung:
    "Eine Skala des CO₂-Gehalts mit den Marken vorher und nachher. Das Kind gibt die Änderung der Temperatur im Gleichgewicht in K an, mit Vorzeichen. Nach einer richtigen Antwort läuft die Änderung in Echtzeit.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer: "Eine Zahl eingeben, in W/m² oder in K (Komma oder Punkt, mit Vorzeichen); danach „Prüfen“.",
  correct:
    "Richtig ist: Sonne mal (1 − Albedo) minus Abgabe (auf 1 W/m² genau); bei der Albedo die Abgabe im neuen Gleichgewicht, Sonne mal (1 − Albedo nachher), auf 4 W/m² genau; beim CO₂ die Zahl der Verdopplungen mal die Erwärmung je Verdopplung, auf einen halben Kelvin genau.",
  mistakes: FEHLER.map((f) => f.text),
};
