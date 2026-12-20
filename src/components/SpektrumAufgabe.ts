// Die Logik von SpektrumAufgabe.vue. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Fünf Arten:
// „sensor“ (welcher Sensor zeigt die Strahlung einer Quelle), „messen“ (Wellenlänge am Lineal), „faktor“ (wievielmal
// länger an der Skala), „energie“ (wievielmal mehr Energie je Teilchen), „ordnen“ (Quellen sortieren). Die Zahlen
// stehen in der Zeichnung, nicht im Aufgabentext.
import { GERAETE, SENSOREN, bandVon, geraet, laenge, mische, rund, zahl, zufall } from "./Strahlung.ts";
import type { GeraetId, SensorId } from "./Strahlung.ts";

export type Art = "sensor" | "messen" | "faktor" | "energie" | "ordnen";

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

/** Eine Option-Id (sensor), eine Zahl (messen, faktor, energie) oder die Ids der Quellen in der Reihenfolge (ordnen). */
export type Answer = string | number | string[];

export interface Option {
  id: string;
  name: string;
}

export interface Task {
  art: Art;
  form: string;
  /** Die Marken auf der Leiste: Name und Wellenlänge in m. */
  marken: { name: string; lambda: number }[];
  /** Das Wellenbild mit Lineal der Art „messen“. */
  welle?: { laenge: number; start: number; zahl: number };
  /** Die Auswahl: Sensoren oder die Quellen zum Ordnen, in der Reihenfolge der Anzeige. */
  optionen: Option[];
  richtig: Answer;
  toleranz: number;
  /** Zusatzangaben für Rückmeldung und Tutor. */
  daten: Record<string, number | string>;
}

// ---------------------------------------------------------------------------------------------------------------
// Sensor wählen

const KEINER = "keiner";
const SENSOR_OPTIONEN: Option[] = [
  ...(["handykamera", "waermebild", "uvkarte", "roentgenfilm"] as SensorId[]).map((id) => ({
    id,
    name: SENSOREN.find((s) => s.id === id)?.name ?? id,
  })),
  { id: KEINER, name: "keiner der vier" },
];

/** Quellen und der Sensor, der ihre Strahlung zeigt; drei von zwölf lösen auch Menschen nach Alltagsregeln. */
const POOL: readonly { quelle: GeraetId; sensor: SensorId | typeof KEINER }[] = [
  { quelle: "fernbedienung", sensor: "handykamera" },
  { quelle: "mensch", sensor: "waermebild" },
  { quelle: "radar", sensor: KEINER },
  { quelle: "ueberwachung", sensor: "handykamera" },
  { quelle: "eiswuerfel", sensor: "waermebild" },
  { quelle: "router", sensor: KEINER },
  { quelle: "lichtschranke", sensor: "handykamera" },
  { quelle: "sonnenbrand", sensor: "uvkarte" },
  { quelle: "herdplatte", sensor: "waermebild" },
  { quelle: "handy", sensor: KEINER },
  { quelle: "schwarzlicht", sensor: "uvkarte" },
  { quelle: "radiosender", sensor: KEINER },
];

function sensorAufgabe(seed: number): Task {
  const next = zufall(seed);
  const eintrag = POOL[(seed - 1) % POOL.length] as (typeof POOL)[number];
  const g = geraet(eintrag.quelle);
  return {
    art: "sensor",
    form: eintrag.sensor,
    marken: [{ name: g.name, lambda: g.lambda }],
    optionen: mische(next, SENSOR_OPTIONEN),
    richtig: eintrag.sensor,
    toleranz: 0,
    daten: { quelle: g.id, band: bandVon(g.lambda).name },
  };
}

/** Die Alltagsregel: „Infrarot ist Wärme, also die Wärmebildkamera; alles andere Unsichtbare zeigt die Handykamera.“ */
function sensorNaiv(task: Task): Answer {
  const band = bandVon(task.marken[0]?.lambda ?? 1).id;
  if (band === "nahir" || band === "waerme") return "waermebild";
  return "handykamera";
}

// ---------------------------------------------------------------------------------------------------------------
// Wellenlänge messen

function messenAufgabe(seed: number): Task {
  const next = zufall(seed);
  const l = [1.5, 2, 2.5, 3, 3.5, 4, 4.5][(seed - 1) % 7] as number;
  const start = [0.5, 1, 1.5, 2][Math.floor(next() * 4)] as number;
  const n = Math.min(4, Math.floor((14 - start) / l));
  return {
    art: "messen",
    form: `${n}`,
    marken: [],
    welle: { laenge: l, start, zahl: n },
    optionen: [],
    richtig: l,
    toleranz: 0.15,
    daten: { l, start, n },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Faktor an der Skala und Energie je Teilchen

/** Zehnerpotenzen ohne Beschriftung an der Skala: Lernende zählen Striche, sie lesen keine Zahl ab. */
const UNBESCHRIFTET = [-11, -10, -8, -7, -5, -4, -2, -1, 1, 2];

/** Alle Paare von unbeschrifteten Strichen, die 2 bis 5 Zehnerpotenzen auseinander liegen. */
const PAARE: readonly [number, number][] = UNBESCHRIFTET.flatMap((a) =>
  UNBESCHRIFTET.filter((b) => b - a >= 2 && b - a <= 5).map((b): [number, number] => [a, b]),
);

function faktorAufgabe(seed: number, energie: boolean): Task {
  const next = zufall(seed);
  const [kurz, lang] = PAARE[(seed - 1 + Math.floor(next() * PAARE.length)) % PAARE.length] as [number, number];
  const k = lang - kurz;
  return {
    art: energie ? "energie" : "faktor",
    form: `${k}`,
    // A liegt immer oben (kurze Welle), B unten
    marken: [
      { name: "Strahlung A", lambda: 10 ** kurz },
      { name: "Strahlung B", lambda: 10 ** lang },
    ],
    optionen: [],
    richtig: 10 ** k,
    toleranz: 0,
    daten: { k, kurz, lang },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Quellen ordnen

/** Wie gefährlich oder stark die Quelle im Alltag wirkt: die Reihenfolge, nach der Menschen ohne die Seite ordnen. */
const ALLTAG: Partial<Record<GeraetId, number>> = {
  radiosender: 1,
  mensch: 2,
  fernbedienung: 2.5,
  sonne: 3,
  radar: 4,
  sonnenbrand: 5,
  handy: 7,
  mikrowelle: 8,
  zahnarzt: 9,
  kobalt: 10,
};
const GRUPPE_M: GeraetId[] = ["handy", "mikrowelle"];
const GRUPPE_W: GeraetId[] = ["mensch", "fernbedienung", "sonne", "sonnenbrand"];
const REST: GeraetId[] = ["radiosender", "radar", "zahnarzt", "kobalt"];

const KRITERIEN = {
  lang: "Ordne nach der Wellenlänge: Die längste Welle kommt zuerst.",
  kurz: "Ordne nach der Wellenlänge: Die kürzeste Welle kommt zuerst.",
  viel: "Ordne nach der Energie je Teilchen: Die größte kommt zuerst.",
  wenig: "Ordne nach der Energie je Teilchen: Die kleinste kommt zuerst.",
} as const;
type Kriterium = keyof typeof KRITERIEN;
const KRITERIUM_LISTE: Kriterium[] = ["lang", "viel", "kurz", "wenig"];

/** Die Quellen nach dem Kriterium. */
function geordnet(ids: readonly GeraetId[], k: Kriterium): GeraetId[] {
  const nachLambda = [...ids].sort((x, y) => geraet(y).lambda - geraet(x).lambda); // längste zuerst
  return k === "lang" || k === "wenig" ? nachLambda : nachLambda.reverse();
}

function ordnenAufgabe(seed: number): Task {
  const next = zufall(seed);
  const m = GRUPPE_M[Math.floor(next() * GRUPPE_M.length)] as GeraetId;
  const w = GRUPPE_W[Math.floor(next() * GRUPPE_W.length)] as GeraetId;
  const rest = mische(next, REST).slice(0, 2);
  const ids = [m, w, ...rest];
  const k = KRITERIUM_LISTE[(seed - 1) % KRITERIUM_LISTE.length] as Kriterium;
  return {
    art: "ordnen",
    form: k,
    marken: [],
    optionen: mische(next, ids).map((id) => ({ id, name: geraet(id).name })),
    richtig: geordnet(ids, k),
    toleranz: 0,
    daten: { kriterium: k, text: KRITERIEN[k] },
  };
}

/** Die Alltagsregel: nach dem Gefühl für „wie stark“ ordnen, aufsteigend bei „wenig“ und „lang“. */
function ordnenNaiv(task: Task): Answer {
  const k = String(task.daten["kriterium"]) as Kriterium;
  const ids = task.optionen.map((o) => o.id as GeraetId);
  const aufsteigend = [...ids].sort((x, y) => (ALLTAG[x] ?? 0) - (ALLTAG[y] ?? 0));
  return k === "lang" || k === "wenig" ? aufsteigend : aufsteigend.reverse();
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "sensor") {
    case "messen":
      return messenAufgabe(seed);
    case "faktor":
      return faktorAufgabe(seed, false);
    case "energie":
      return faktorAufgabe(seed, true);
    case "ordnen":
      return ordnenAufgabe(seed);
    default:
      return sensorAufgabe(seed);
  }
}

const gleich = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i]);

export function check(task: Task, answer: Answer): boolean {
  if (Array.isArray(answer)) return Array.isArray(task.richtig) && gleich(answer, task.richtig);
  if (typeof answer === "string") return answer === task.richtig;
  if (typeof task.richtig !== "number" || !Number.isFinite(answer)) return false;
  return Math.abs(answer - task.richtig) <= Math.max(task.toleranz, Math.abs(task.richtig) * 0.001) + 1e-9;
}

export const solution = (task: Task): Answer => task.richtig;

/** Typische Fehler: Text und die Antwort, die dieser Fehler gibt. */
interface Fehler {
  art: Art;
  text: string;
  antwort: (t: Task) => Answer;
}
const num = (t: Task, key: string): number => Number(t.daten[key]);

const FEHLER: Fehler[] = [
  {
    art: "sensor",
    text: "Infrarot mit Wärme gleichgesetzt: Die Wärmebildkamera zeigt jedes Infrarot.",
    antwort: () => "waermebild",
  },
  { art: "sensor", text: "Gemeint, die Handykamera zeige jede unsichtbare Strahlung.", antwort: () => "handykamera" },
  { art: "sensor", text: "Gemeint, was man nicht sehe, strahle nicht: keiner der Sensoren.", antwort: () => KEINER },
  { art: "messen", text: "Von Berg zu Tal gemessen: halbe Wellenlänge.", antwort: (t) => rund(num(t, "l") / 2, 3) },
  {
    art: "messen",
    text: "Die Länge des ganzen Wellenbilds gemessen.",
    antwort: (t) => rund(num(t, "l") * num(t, "n"), 3),
  },
  {
    art: "faktor",
    text: "Die Striche gezählt und die Zahl der Striche als Faktor genommen.",
    antwort: (t) => num(t, "k"),
  },
  {
    art: "faktor",
    text: "Mal 10 je Strich gerechnet, aber addiert (10 mal die Strichzahl).",
    antwort: (t) => 10 * num(t, "k"),
  },
  { art: "faktor", text: "Beide Marken mitgezählt: einen Strich zu viel.", antwort: (t) => 10 ** (num(t, "k") + 1) },
  {
    art: "energie",
    text: "Gemeint, die kürzere Welle trage weniger Energie: der Kehrwert.",
    antwort: (t) => rund(10 ** -num(t, "k"), 8),
  },
  { art: "energie", text: "Die Striche gezählt und die Zahl als Faktor genommen.", antwort: (t) => num(t, "k") },
  { art: "energie", text: "Einen Strich zu viel gezählt.", antwort: (t) => 10 ** (num(t, "k") + 1) },
  {
    art: "ordnen",
    text: "Nach dem Gefühl geordnet, wie stark oder gefährlich die Quelle wirkt.",
    antwort: (t) => ordnenNaiv(t),
  },
  {
    art: "ordnen",
    text: "Die Reihenfolge umgekehrt: kurz und lang vertauscht.",
    antwort: (t) => [...(t.richtig as string[])].reverse(),
  },
];

/** Die Antwort, die ein Mensch nach Alltagsregeln ohne die Seite gibt. */
export function naiv(task: Task): Answer {
  switch (task.art) {
    case "sensor":
      return sensorNaiv(task);
    case "messen":
      return rund(num(task, "l") * num(task, "n"), 3);
    case "faktor":
      return num(task, "k");
    case "energie":
      return rund(10 ** -num(task, "k"), 8);
    default:
      return ordnenNaiv(task);
  }
}

/** Eine falsche Antwort: die des naiven Lösers, sonst eine daneben. */
export function wrong(task: Task): Answer {
  const n = naiv(task);
  if (!check(task, n)) return n;
  if (task.art === "sensor") return task.richtig === KEINER ? "handykamera" : KEINER;
  if (task.art === "ordnen") return [...(task.richtig as string[])].reverse();
  return (task.richtig as number) * 7;
}

const nahAn = (a: Answer, b: Answer): boolean =>
  Array.isArray(a) || Array.isArray(b)
    ? Array.isArray(a) && Array.isArray(b) && gleich(a, b)
    : typeof a === "number" && typeof b === "number"
      ? Math.abs(a - b) <= Math.max(Math.abs(b) * 0.001, 0.1)
      : a === b;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  switch (task.art) {
    case "sensor": {
      const quelle = task.marken[0]?.name ?? "";
      const band = String(task.daten["band"]);
      if (answer === KEINER)
        return task.daten["quelle"] === "eiswuerfel"
          ? "Auch ein kalter Körper strahlt: Jeder Körper gibt Wärmestrahlung ab. Vergleiche den Bereich der Quelle mit den Bereichen der vier Sensoren."
          : `Einer der vier Sensoren erfasst den Bereich „${band}“. Vergleiche den Bereich der Quelle „${quelle}“ mit den Bereichen der Sensoren.`;
      const s = SENSOREN.find((x) => x.id === answer);
      if (s === undefined) return "Wähle einen Sensor oder „keiner der vier“.";
      if (answer === "waermebild")
        return `Die Wärmebildkamera erfasst nur Wärmestrahlung mit Wellenlängen von etwa 8 bis 14 µm. Die Quelle liegt im Bereich „${band}“. Infrarot ist nicht gleich Wärmestrahlung: Der Bereich ist sehr breit.`;
      if (answer === "handykamera")
        return `Die Handykamera erfasst Licht und das nahe Infrarot bis etwa 1 µm. Die Quelle liegt im Bereich „${band}“. Vergleiche, wo dieser Bereich auf der Leiste liegt.`;
      return `Der Sensor „${s.name}“ erfasst den Bereich „${band}“ nicht. Vergleiche den Bereich der Quelle mit dem des Sensors.`;
    }
    case "messen": {
      if (typeof answer === "number" && nahAn(answer, rund(num(task, "l") / 2, 3)))
        return "Das ist der Abstand von einem Berg zu einem Tal, nur eine halbe Welle. Die Wellenlänge misst du von einem Berg zum nächsten Berg.";
      if (typeof answer === "number" && nahAn(answer, rund(num(task, "l") * num(task, "n"), 3)))
        return "Das ist die Länge des ganzen Bildes, es zeigt mehrere Wellen hintereinander. Die Wellenlänge ist nur das Stück von einem Berg zum nächsten.";
      return "Lies am Lineal die Stellen von zwei Bergen ab, die nebeneinander liegen (markiert mit Punkten). Der Abstand der beiden Stellen ist die Wellenlänge, in cm.";
    }
    case "faktor": {
      const k = num(task, "k");
      if (nahAn(answer, k))
        return "Du hast die Striche gezählt und die Zahl genommen. Auf der Leiste ist jeder Strich zehnmal so lang wie der vorige. Du musst also für jeden Strich mit 10 malnehmen.";
      if (nahAn(answer, 10 * k))
        return "Du hast 10 mit der Zahl der Striche malgenommen. Jeder Strich heißt aber: noch einmal mal 10, nicht plus 10.";
      if (nahAn(answer, 10 ** (k + 1)))
        return "Du hast einen Strich zu viel gezählt. Zähle die Abstände zwischen den beiden Marken, nicht die Striche samt der Marken.";
      return "Zähle die Striche zwischen den beiden Marken. Jeder Strich bedeutet: zehnmal so lang wie der vorige.";
    }
    case "energie": {
      const k = num(task, "k");
      if (typeof answer === "number" && answer < 1)
        return "Du hast es andersherum gerechnet. Kürzere Wellen tragen mehr Energie je Teilchen, nicht weniger. Strahlung A liegt oben auf der Leiste.";
      if (nahAn(answer, k))
        return "Du hast die Striche gezählt und die Zahl genommen. Jeder Strich ist ein Faktor 10 in der Wellenlänge, und die Energie je Teilchen ändert sich umgekehrt zur Wellenlänge.";
      if (nahAn(answer, 10 ** (k + 1)))
        return "Du hast einen Strich zu viel gezählt: Zähle die Abstände zwischen den Marken.";
      return "Zähle die Striche zwischen den Marken: Jeder ist ein Faktor 10 in der Wellenlänge. Die Energie je Teilchen verhält sich umgekehrt zur Wellenlänge.";
    }
    default: {
      if (Array.isArray(answer) && nahAn(answer, ordnenNaiv(task)))
        return "Das ist die Reihenfolge nach dem Gefühl, wie stark eine Quelle wirkt. Die Leiste ordnet nach der Wellenlänge, und die Energie je Teilchen hängt von ihr ab.";
      if (Array.isArray(answer) && nahAn(answer, [...(task.richtig as string[])].reverse()))
        return "Die Reihenfolge ist genau umgekehrt. Prüfe noch einmal, was bei dieser Aufgabe zuerst kommt, und wo kurze Wellen auf der Leiste stehen.";
      return "Prüfe die Reihenfolge: Suche die Bereiche der Quellen auf der Leiste und lies ab, wie lang die Wellen dort sind.";
    }
  }
}

/** Die Zeichnung als Text, für alle ohne die Zeichnung und für den Tutor. */
export function angaben(task: Task): string {
  switch (task.art) {
    case "sensor":
      return `Auf der Leiste ist die Quelle „${task.marken[0]?.name}“ im Bereich „${task.daten["band"]}“ markiert. Zur Wahl stehen: ${task.optionen.map((o) => o.name).join(", ")}.`;
    case "messen":
      return `Ein Wellenbild mit ${task.daten["n"]} Wellen steht über einem Lineal in cm. Der erste Berg liegt bei ${zahl(num(task, "start"), 1)} cm, der zweite bei ${zahl(num(task, "start") + num(task, "l"), 1)} cm.`;
    case "faktor":
    case "energie":
      return `Auf der Leiste liegt Strahlung A bei ${laenge(10 ** num(task, "kurz"))} und Strahlung B bei ${laenge(10 ** num(task, "lang"))}.`;
    default:
      return `${task.daten["text"]} Zur Wahl stehen: ${task.optionen.map((o) => o.name).join(", ")}.`;
  }
}

export function show(answer: Answer, task?: Task, _props?: Props, _lang?: string): string {
  if (Array.isArray(answer)) return answer.map((id) => GERAETE.find((g) => g.id === id)?.name ?? id).join(" → ");
  if (typeof answer === "string") return task?.optionen.find((o) => o.id === answer)?.name ?? answer;
  return task?.art === "messen" ? `${zahl(answer, 2)} cm` : zahl(answer, 8);
}

/** Der Satz über der Auswahl: bei „ordnen“ nennt er das Kriterium, sonst die Frage der Seite. */
export function frageText(task: Task, props: Props): string {
  const zusatz =
    task.art === "ordnen"
      ? ` ${task.daten["text"]}`
      : task.art === "energie"
        ? " Gib den Faktor als Zahl an."
        : task.art === "faktor"
          ? " Gib den Faktor als Zahl an."
          : task.art === "messen"
            ? " Gib die Länge in cm an."
            : "";
  return `${props.frage}${zusatz}`;
}

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${frageText(task, props)} ${angaben(task)}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: angaben(task) };
}

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur Einträge der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  return FEHLER.map((f) => {
    if (f.art !== task.art) return undefined;
    const a = f.antwort(task);
    return check(task, a) ? undefined : a;
  });
}

const ABOUT: Record<Art, string> = {
  sensor:
    "Auf der Leiste steht eine Quelle im Bereich ihrer Strahlung. Das Kind wählt den Sensor (Handykamera, Wärmebildkamera, UV-Karte, Röntgenfilm oder keiner), der diese Strahlung sichtbar macht.",
  messen:
    "Ein Wellenbild über einem Lineal in cm, die Berge sind mit Punkten markiert. Das Kind gibt die Wellenlänge in cm an.",
  faktor:
    "Zwei Marken auf der Skala der Wellenlänge, die auf Zehnerstrichen liegen. Das Kind gibt an, wievielmal länger die Welle von B ist als die von A.",
  energie:
    "Zwei Marken auf der Skala der Wellenlänge, die auf Zehnerstrichen liegen. Das Kind gibt an, wievielmal mehr Energie je Teilchen die kürzere Strahlung A hat als B.",
  ordnen:
    "Vier Quellen zum Ordnen nach Wellenlänge oder Energie je Teilchen. Das Kind tippt sie in der Reihenfolge an.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer:
    "Je nach Aufgabe: eine Option wählen, eine Zahl eingeben (Komma oder Punkt) oder die Quellen in der Reihenfolge antippen; danach „Prüfen“.",
  correct:
    "Richtig ist der Sensor, dessen Bereich die Strahlung erfasst, die Wellenlänge von Berg zu Berg (auf 1,5 mm genau), der Faktor 10 hoch Zahl der Striche zwischen den Marken, oder die Reihenfolge nach Wellenlänge, bei Energie umgekehrt.",
  mistakes: FEHLER.map((f) => f.text),
};

/** Liest eine Zahl, wie Lernende sie tippen: „1000“, „1.000“, „1 000“, „0,001“, „2,5“. */
export function liesZahl(text: string): number | undefined {
  let t = text.trim().replace(/\s/g, "");
  if (t === "") return undefined;
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}
