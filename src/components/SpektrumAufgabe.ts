// Die Logik von SpektrumAufgabe.vue. Rein und deterministisch: gleicher Seed, gleiche Aufgabe. Fünf Arten:
// „sensor“ (welcher Sensor zeigt die Strahlung einer Quelle), „messen“ (Wellenlänge am Lineal), „faktor“ (wievielmal
// länger an der Skala), „energie“ (wievielmal mehr Energie je Teilchen), „ordnen“ (Quellen sortieren). Die Zahlen
// stehen in der Zeichnung, nicht im Aufgabentext.
import {
  BAENDER,
  GERAETE,
  SENSOREN,
  geraet,
  laenge,
  lageText,
  mische,
  rund,
  wahl,
  zahl,
  zeile,
  zufall,
} from "./Strahlung.ts";
import type { BandId, GeraetId, SensorId } from "./Strahlung.ts";

export type Art = "sensor" | "quelle" | "messen" | "faktor" | "energie" | "ordnen";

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
// Sensor wählen („sensor“) und Strahlung zum Sensor finden („quelle“). Die Leiste zeigt die Bereiche ohne Namen, nur
// das Fenster des Auges ist benannt: Wer den Bereich finden will, liest die Lage auf der Leiste der Seite ab.

const KEINER = "keiner";
type SensorAntwort = "handykamera" | "waermebild" | "uvkarte" | "roentgenfilm" | typeof KEINER;
const SENSOR_OPTIONEN: Option[] = [
  ...(["handykamera", "waermebild", "uvkarte", "roentgenfilm"] as SensorId[]).map((id) => ({
    id,
    name: SENSOREN.find((s) => s.id === id)?.name ?? id,
  })),
  { id: KEINER, name: "keiner der vier" },
];

/** Der Bereich, in dem jede Antwort richtig ist (Handykamera: das nahe Infrarot, nicht das Licht, das jeder sieht). */
const BEREICH_ZU: Record<Exclude<SensorAntwort, typeof KEINER>, BandId> = {
  handykamera: "nahir",
  waermebild: "waerme",
  uvkarte: "uv",
  roentgenfilm: "roentgen",
};
const KEIN_SENSOR: BandId[] = ["mikro", "radio"];

/**
 * Die richtige Antwort je Nummer, in einem Takt von 20: Handykamera, Röntgenfilm und „keiner“ je 5, Wärmebildkamera 3,
 * UV-Testkarte 2. So liegt jede feste Antwort bei höchstens 25 %, und die Alltagsregel „unter dem Fenster ist Wärme,
 * darüber UV“ trifft nur ein Viertel.
 */
const TAKT: readonly SensorAntwort[] = [
  "handykamera",
  "roentgenfilm",
  KEINER,
  "waermebild",
  "handykamera",
  KEINER,
  "uvkarte",
  "roentgenfilm",
  "handykamera",
  KEINER,
  "waermebild",
  "roentgenfilm",
  "handykamera",
  KEINER,
  "uvkarte",
  "roentgenfilm",
  "waermebild",
  "handykamera",
  KEINER,
  "roentgenfilm",
];

/** Eine Wellenlänge in der Mitte eines Bereichs (auf der Leiste zählt nur die Zeile). */
const mitteVon = (id: BandId): number => {
  if (id === "waerme") return 1e-5; // 10 µm: dort, wo die Wärmebildkamera misst
  const b = BAENDER.find((x) => x.id === id) as (typeof BAENDER)[number];
  return Math.sqrt(b.von * b.bis);
};

function sensorAufgabe(seed: number): Task {
  const next = zufall(seed);
  const richtig = TAKT[(seed - 1) % TAKT.length] as SensorAntwort;
  const band = richtig === KEINER ? wahl(next, KEIN_SENSOR) : BEREICH_ZU[richtig];
  return {
    art: "sensor",
    form: richtig,
    marken: [{ name: "Strahlung X", lambda: mitteVon(band) }],
    optionen: mische(next, SENSOR_OPTIONEN),
    richtig,
    toleranz: 0,
    daten: { band, lage: lageText(band) },
  };
}

/** Die Alltagsregel „Infrarot ist Wärme, Ultraviolett ist Sonne“: unter dem Fenster Wärmebild, darüber UV-Karte. */
function sensorNaiv(task: Task): Answer {
  return zeile(task.daten["band"] as BandId) > zeile("sichtbar") ? "waermebild" : "uvkarte";
}

/**
 * Für „quelle“: der Sensor und die Bereiche, die er nicht erfasst. Handykamera und Wärmebildkamera kommen doppelt so oft
 * wie die UV-Testkarte: Ultraviolett neben dem Licht kennt man aus dem Alltag. Der Röntgenfilm fehlt, denn echter Film
 * wird auch von Licht und Ultraviolett geschwärzt (er liegt darum in einer lichtdichten Hülle).
 */
const QUELLE_SENSOREN: readonly { sensor: Exclude<SensorAntwort, typeof KEINER>; nicht: BandId[] }[] = [
  { sensor: "handykamera", nicht: ["roentgen", "uv", "waerme", "mikro", "radio"] },
  { sensor: "waermebild", nicht: ["roentgen", "uv", "nahir", "mikro", "radio"] },
  { sensor: "handykamera", nicht: ["roentgen", "uv", "waerme", "mikro", "radio"] },
  { sensor: "uvkarte", nicht: ["roentgen", "nahir", "waerme", "mikro", "radio"] },
  { sensor: "waermebild", nicht: ["roentgen", "uv", "nahir", "mikro", "radio"] },
];

function quelleAufgabe(seed: number): Task {
  const next = zufall(seed);
  const q = QUELLE_SENSOREN[(seed - 1) % QUELLE_SENSOREN.length] as (typeof QUELLE_SENSOREN)[number];
  // die richtige Nummer wechselt in einem eigenen Takt, unabhängig vom Sensor
  const richtigeNummer = ((Math.floor((seed - 1) / QUELLE_SENSOREN.length) + seed) % 4) + 1;
  // eine falsche Strahlung liegt direkt am Fenster des Auges (nahes Infrarot oder Ultraviolett): Die Nähe zum Licht
  // allein entscheidet nicht
  const nah = (["nahir", "uv"] as BandId[]).filter((b) => q.nicht.includes(b));
  const naheFalsche = wahl(next, nah);
  const falsche = [
    naheFalsche,
    ...mische(
      next,
      q.nicht.filter((b) => b !== naheFalsche),
    ).slice(0, 2),
  ];
  const baender = mische(next, falsche);
  baender.splice(richtigeNummer - 1, 0, BEREICH_ZU[q.sensor]);
  return {
    art: "quelle",
    form: q.sensor,
    marken: baender.map((b, i) => ({ name: `Strahlung ${i + 1}`, lambda: mitteVon(b) })),
    optionen: [1, 2, 3, 4].map((n) => ({ id: String(n), name: `Strahlung ${n}` })),
    richtig: String(richtigeNummer),
    toleranz: 0,
    daten: {
      sensor: SENSOREN.find((s) => s.id === q.sensor)?.name ?? q.sensor,
      baender: baender.join(","),
      lagen: baender.map((b, i) => `Strahlung ${i + 1} ${lageText(b)}`).join("; "),
    },
  };
}

/** Die Strahlung, die auf der anderen Seite des Fensters liegt als die richtige (oben und unten verwechselt). */
function spiegel(task: Task): Answer {
  const baender = String(task.daten["baender"]).split(",") as BandId[];
  const richtig = baender[Number(task.richtig) - 1] as BandId;
  const ziel = 2 * zeile("sichtbar") - zeile(richtig);
  const i = baender.findIndex((b) => zeile(b) === ziel);
  return i < 0 ? String((Number(task.richtig) % 4) + 1) : String(i + 1);
}

/** Die Alltagsregel für „quelle“: die Strahlung, die dem Fenster des Auges am nächsten liegt, „sieht man fast“. */
function quelleNaiv(task: Task): Answer {
  const baender = String(task.daten["baender"]).split(",") as BandId[];
  const abstand = baender.map((b) => Math.abs(zeile(b) - zeile("sichtbar")));
  return String(abstand.indexOf(Math.min(...abstand)) + 1);
}

// ---------------------------------------------------------------------------------------------------------------
// Wellenlänge messen

function messenAufgabe(seed: number): Task {
  const l = [1.5, 2, 2.5, 3, 3.5, 4, 4.5][(seed - 1) % 7] as number;
  // der erste Berg liegt auf einem Viertelzentimeter zwischen 0,5 und 3 cm: 7 · 11 = 77 verschiedene Bilder
  const start = 0.5 + (Math.floor((seed - 1) / 7) % 11) * 0.25;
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
    // Welche Marke A heißt, wechselt mit der Nummer: Die kürzere Welle ist mal A, mal B
    marken:
      seed % 2 === 1
        ? [
            { name: "Strahlung A", lambda: 10 ** kurz },
            { name: "Strahlung B", lambda: 10 ** lang },
          ]
        : [
            { name: "Strahlung A", lambda: 10 ** lang },
            { name: "Strahlung B", lambda: 10 ** kurz },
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
const GRUPPE_M: GeraetId[] = ["radiosender", "handy", "mikrowelle", "radar"];
const GRUPPE_W: GeraetId[] = ["mensch", "fernbedienung", "sonne", "sonnenbrand"];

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
  // zwei Quellen aus den Wellen unterhalb von Infrarot und zwei aus Infrarot bis UV: Auch innerhalb einer Gruppe muss man ordnen
  const ids = [...mische(next, GRUPPE_M).slice(0, 2), ...mische(next, GRUPPE_W).slice(0, 2)];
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
    case "quelle":
      return quelleAufgabe(seed);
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
    text: "Infrarot mit Wärme gleichgesetzt: unter dem Fenster des Auges die Wärmebildkamera, darüber die UV-Testkarte.",
    antwort: (t) => sensorNaiv(t),
  },
  { art: "sensor", text: "Gemeint, die Handykamera zeige jede unsichtbare Strahlung.", antwort: () => "handykamera" },
  { art: "sensor", text: "Gemeint, was man nicht sehe, erfasse kein Sensor: keiner der vier.", antwort: () => KEINER },
  {
    art: "quelle",
    text: "Die Strahlung gewählt, die dem Fenster des Auges am nächsten liegt.",
    antwort: (t) => quelleNaiv(t),
  },
  {
    art: "quelle",
    text: "Die Strahlung auf der anderen Seite des Fensters gewählt: Bereiche über und unter dem Fenster verwechselt.",
    antwort: (t) => spiegel(t),
  },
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
    case "quelle":
      return quelleNaiv(task);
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
  if (task.art === "quelle") return String((Number(task.richtig) % 4) + 1);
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
      const lage = String(task.daten["lage"]);
      if (answer === KEINER)
        return `Du meinst, keiner der vier Sensoren erfasse die Strahlung X. Sie liegt ${lage}. Suche diese Zeile auf der Leiste im Abschnitt „Ausprobieren“ und lies den Namen des Bereichs ab. Vergleiche ihn mit der Tabelle der Sensoren.`;
      const s = SENSOREN.find((x) => x.id === answer);
      if (s === undefined) return "Wähle einen Sensor oder „keiner der vier“.";
      return `Der Sensor „${s.name}“ erfasst diesen Bereich nicht. Die Strahlung X liegt ${lage}. Suche diese Zeile auf der Leiste im Abschnitt „Ausprobieren“, lies den Namen des Bereichs ab und vergleiche ihn mit der Tabelle der Sensoren.`;
    }
    case "quelle": {
      const baender = String(task.daten["baender"]).split(",") as BandId[];
      const b = baender[Number(answer) - 1];
      if (b === undefined) return "Wähle eine der vier Strahlungen.";
      return `Der Sensor „${task.daten["sensor"]}“ erfasst die Strahlung ${String(answer)} nicht: Sie liegt ${lageText(b)}. Suche in der Tabelle, welchen Bereich dieser Sensor erfasst, und finde die Zeile dieses Bereichs auf der Leiste im Abschnitt „Ausprobieren“.`;
    }
    case "messen": {
      if (typeof answer === "number" && nahAn(answer, rund(num(task, "l") / 2, 3)))
        return "Das ist der Abstand von einem Berg zu einem Tal, nur eine halbe Welle. Die Wellenlänge misst du von einem Berg zum nächsten Berg.";
      if (typeof answer === "number" && nahAn(answer, rund(num(task, "l") * num(task, "n"), 3)))
        return "Das ist die Länge des ganzen Bildes, es zeigt mehrere Wellen hintereinander. Die Wellenlänge ist nur das Stück von einem Berg zum nächsten.";
      return "Lies am Lineal die Stellen von zwei Bergen ab, die nebeneinander liegen. Berge sind die höchsten Stellen der Welle, Täler die tiefsten, beide sind mit Punkten markiert. Der Abstand der beiden Berge ist die Wellenlänge, in cm.";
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
        return "Du hast es andersherum gerechnet. Kürzere Wellen tragen mehr Energie je Teilchen, nicht weniger. Gefragt ist die Strahlung mit der kürzeren Welle.";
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
      return "Prüfe die Reihenfolge: Suche die Quellen in der Tabelle oder auf der Leiste der Seite und lies ab, wie lang ihre Wellen sind. Kurze Wellen stehen auf der Leiste oben, und mit der Wellenlänge ändert sich auch die Energie je Teilchen.";
    }
  }
}

/** Die Zeichnung als Text, für alle ohne die Zeichnung und für den Tutor. */
export function angaben(task: Task): string {
  switch (task.art) {
    case "sensor":
      return `Auf der Leiste mit Bereichen ohne Namen ist die Strahlung X markiert: Sie liegt ${task.daten["lage"]}. Zur Wahl stehen: ${task.optionen.map((o) => o.name).join(", ")}.`;
    case "quelle":
      return `Gegeben ist der Sensor ${task.daten["sensor"]}. Auf der Leiste mit Bereichen ohne Namen liegen vier Strahlungen: ${task.daten["lagen"]}.`;
    case "messen":
      return `Ein Wellenbild mit ${task.daten["n"]} Bergen steht über einem Lineal in cm. Berge und Täler sind mit Punkten markiert. Der erste Berg liegt bei ${zahl(num(task, "start"), 1)} cm, das erste Tal bei ${zahl(num(task, "start") + num(task, "l") / 2, 2)} cm.`;
    case "faktor":
    case "energie":
      return `Auf der Leiste liegt ${task.marken[0]?.name} bei ${laenge(task.marken[0]?.lambda ?? 1)} und ${task.marken[1]?.name} bei ${laenge(task.marken[1]?.lambda ?? 1)}.`;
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
  if (task.art === "quelle") return `${props.frage} Sensor: ${task.daten["sensor"]}.`;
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
    "Auf der Leiste mit Bereichen ohne Namen (nur das Fenster des Auges ist benannt) ist eine Strahlung X markiert. Das Kind findet den Bereich über die Lage zum Fenster des Auges und wählt den Sensor (Handykamera, Wärmebildkamera, UV-Testkarte, Röntgenfilm in Hülle oder keiner), der sie erfasst.",
  quelle:
    "Ein Sensor ist gegeben, auf der Leiste mit Bereichen ohne Namen liegen vier Strahlungen. Das Kind wählt die eine, die der Sensor erfasst.",
  messen:
    "Ein Wellenbild über einem Lineal in cm, Berge und Täler sind mit Punkten markiert. Das Kind gibt die Wellenlänge in cm an.",
  faktor:
    "Zwei Marken auf der Skala der Wellenlänge, die auf Zehnerstrichen liegen, ein Strich ist beschriftet. Das Kind gibt an, wievielmal länger die längere Welle ist als die kürzere.",
  energie:
    "Zwei Marken auf der Skala der Wellenlänge, die auf Zehnerstrichen liegen, ein Strich ist beschriftet. Das Kind gibt an, wievielmal mehr Energie je Teilchen die Strahlung mit der kürzeren Welle hat als die mit der längeren.",
  ordnen:
    "Vier Quellen zum Ordnen nach Wellenlänge oder Energie je Teilchen. Das Kind tippt sie in der Reihenfolge an.",
};

export const about = {
  task: Object.values(ABOUT).join(" Oder: "),
  answer:
    "Je nach Aufgabe: eine Option wählen, eine Zahl eingeben (Komma oder Punkt) oder die Quellen in der Reihenfolge antippen; danach „Prüfen“.",
  correct:
    "Richtig ist der Sensor, dessen Bereich die Strahlung erfasst (oder die Strahlung im Bereich des Sensors), die Wellenlänge von Berg zu Berg (auf 1,5 mm genau), der Faktor 10 hoch Zahl der Striche zwischen den Marken, oder die Reihenfolge nach Wellenlänge, bei Energie umgekehrt.",
  mistakes: FEHLER.map((f) => f.text),
};

/**
 * Liest eine Zahl, wie Lernende sie tippen: „1000“, „1.000“, „1 000“, „0,001“, „2,5“, „+6“, „−2“ (auch mit dem
 * Minuszeichen U+2212) und mit Einheit dahinter („238 W/m²“, „6 K“, „4 cm“).
 */
export function liesZahl(text: string): number | undefined {
  let t = text
    .trim()
    .replace(/[\u2212\u2013]/g, "-")
    .replace(/\s/g, "")
    .replace(/(W\/m²|W\/m2|mal|cm|nm|µm|K|°C|%)$/i, "");
  if (t === "") return undefined;
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}
