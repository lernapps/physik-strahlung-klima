// Rechenkern der Strahlungs-Komponenten: Wellenlängen und Bänder, Sensoren und Geräte, Wärmestrahler, Strahlungsbilanz
// der Erde, Kipplandschaft. Anzeige und Prüfung rechnen mit diesem Code, ohne Zufall. Alle Längen in m.

// ---------------------------------------------------------------------------------------------------------------
// Hilfen

/** Ein kleiner Zufallsgenerator mit Seed (mulberry32): gleiche Nummer, gleiche Folge. */
export function zufall(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ein Element einer Liste nach der Zufallsfolge. */
export const wahl = <T>(next: () => number, liste: readonly T[]): T => liste[Math.floor(next() * liste.length)] as T;

/** Die Liste in zufälliger Reihenfolge (Fisher-Yates mit der Zufallsfolge). */
export function mische<T>(next: () => number, liste: readonly T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/** Auf `n` Stellen gerundet. */
export const rund = (x: number, n = 6): number => Math.round(x * 10 ** n) / 10 ** n + 0;

/** Eine Zahl mit Dezimalkomma, auf `stellen` Stellen gerundet, ohne überflüssige Nullen. */
export function zahl(wert: number, stellen = 1): string {
  const g = rund(wert, stellen);
  return String(Object.is(g, -0) ? 0 : g).replace(".", ",");
}

/** Ein Takt der Strahlungsbilanz in ms: Eine Runde dauert 2 s, nie schneller. */
export const RUNDE_MS = 2000;

// ---------------------------------------------------------------------------------------------------------------
// Skala und Bänder

/** Die Leiste reicht von 1 pm (10^-12 m) bis 1 km (10^3 m): 15 Zehnerpotenzen. */
export const LOG_MIN = -12;
export const LOG_MAX = 3;

/** Die Lage einer Wellenlänge auf der Leiste von 0 (kürzeste, oben) bis 1 (längste, unten). */
export const lage = (lambda: number): number =>
  (Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(lambda))) - LOG_MIN) / (LOG_MAX - LOG_MIN);

/** Eine Länge mit der passenden Einheit, zum Beispiel „940 nm“, „9,4 µm“, „12 cm“, „3 m“. */
export function laenge(lambda: number): string {
  const einheiten: [number, string][] = [
    [1e3, "km"],
    [1, "m"],
    [1e-2, "cm"],
    [1e-3, "mm"],
    [1e-6, "µm"],
    [1e-9, "nm"],
    [1e-12, "pm"],
  ];
  const [faktor, name] = einheiten.find(([f]) => lambda >= f * 0.9999) ?? einheiten[einheiten.length - 1]!;
  const wert = lambda / faktor;
  return `${zahl(wert, wert >= 100 ? 0 : wert >= 10 ? 1 : 2)} ${name}`;
}

export type BandId = "gamma" | "roentgen" | "uv" | "sichtbar" | "nahir" | "waerme" | "mikro" | "radio";

export interface Band {
  id: BandId;
  name: string;
  /** Kurze und lange Grenze in m. */
  von: number;
  bis: number;
}

/** Die Bereiche des Spektrums von kurzen zu langen Wellen. Die Grenzen sind Absprachen, keine Naturgrenzen. */
export const BAENDER: readonly Band[] = [
  { id: "gamma", name: "Gamma", von: 1e-12, bis: 1e-11 },
  { id: "roentgen", name: "Röntgen", von: 1e-11, bis: 1e-8 },
  { id: "uv", name: "Ultraviolett", von: 1e-8, bis: 3.8e-7 },
  { id: "sichtbar", name: "sichtbar", von: 3.8e-7, bis: 7.8e-7 },
  { id: "nahir", name: "nahes Infrarot", von: 7.8e-7, bis: 1.4e-6 },
  { id: "waerme", name: "Wärme-Infrarot", von: 1.4e-6, bis: 1e-3 },
  { id: "mikro", name: "Mikrowellen", von: 1e-3, bis: 1 },
  { id: "radio", name: "Radiowellen", von: 1, bis: 1e3 },
];

/** Der Bereich, in dem eine Wellenlänge liegt. */
export function bandVon(lambda: number): Band {
  return (
    BAENDER.find((b) => lambda >= b.von && lambda < b.bis) ?? (BAENDER[lambda < 1e-12 ? 0 : BAENDER.length - 1] as Band)
  );
}

/** Die Zeile eines Bereichs auf der Leiste ohne Maßstab, von oben gezählt ab 0 (Gamma). */
export const zeile = (id: BandId): number => BAENDER.findIndex((b) => b.id === id);

/** Die Lage einer Zeile zum Fenster des Auges, als Text: „direkt unter dem Fenster des Auges“. */
export function lageText(id: BandId): string {
  const d = zeile(id) - zeile("sichtbar");
  if (d === 0) return "im Fenster des Auges";
  const n = ["", "direkt", "zwei Zeilen", "drei Zeilen", "vier Zeilen"][Math.abs(d)] ?? `${Math.abs(d)} Zeilen`;
  return `${n} ${d < 0 ? "über" : "unter"} dem Fenster des Auges`;
}

// ---------------------------------------------------------------------------------------------------------------
// Sensoren und Geräte

export type SensorId = "auge" | "handykamera" | "waermebild" | "uvkarte" | "roentgenfilm" | "antenne";

export interface Sensor {
  id: SensorId;
  name: string;
  von: number;
  bis: number;
  /** Die Bereiche, die er erfasst (für die Leiste ohne Maßstab). */
  baender: BandId[];
  /** Was er den Menschen zeigt. */
  zeigt: string;
}

export const SENSOREN: readonly Sensor[] = [
  { id: "auge", name: "Auge", von: 3.8e-7, bis: 7.8e-7, baender: ["sichtbar"], zeigt: "Licht, das wir sehen" },
  {
    id: "handykamera",
    name: "Handykamera",
    von: 4e-7,
    bis: 1.1e-6,
    baender: ["sichtbar", "nahir"],
    zeigt: "ein Bild auf dem Display",
  },
  {
    id: "waermebild",
    name: "Wärmebildkamera",
    von: 8e-6,
    bis: 1.4e-5,
    baender: ["waerme"],
    zeigt: "ein Bild der Wärmestrahlung",
  },
  {
    id: "uvkarte",
    name: "UV-Testkarte",
    von: 2.8e-7,
    bis: 4e-7,
    baender: ["uv"],
    zeigt: "eine Anzeige der UV-Strahlung",
  },
  {
    id: "roentgenfilm",
    name: "Röntgenfilm in Hülle",
    von: 1e-11,
    bis: 1e-8,
    baender: ["roentgen"],
    zeigt: "ein Röntgenbild",
  },
  {
    id: "antenne",
    name: "Antenne",
    von: 1e-2,
    bis: 1e3,
    baender: ["radio"],
    zeigt: "ein Signal im Empfänger",
  },
];

export const sensor = (id: SensorId): Sensor => SENSOREN.find((s) => s.id === id) as Sensor;

/** Ob ein Sensor Strahlung dieser Wellenlänge erfasst. */
export const erfasst = (s: Sensor, lambda: number): boolean => lambda >= s.von && lambda <= s.bis;

export type GeraetId =
  | "radiosender"
  | "router"
  | "handy"
  | "mikrowelle"
  | "radar"
  | "mensch"
  | "eiswuerfel"
  | "herdplatte"
  | "fernbedienung"
  | "ueberwachung"
  | "lichtschranke"
  | "laser"
  | "sonne"
  | "schwarzlicht"
  | "sonnenbrand"
  | "zahnarzt"
  | "kobalt";

export interface Geraet {
  id: GeraetId;
  name: string;
  lambda: number;
}

/** Quellen mit gerundeten Lehrbuchwerten: Wellenlänge der Strahlung, die sie hauptsächlich abgeben. */
export const GERAETE: readonly Geraet[] = [
  { id: "radiosender", name: "UKW-Radiosender", lambda: 3 },
  { id: "router", name: "WLAN-Router", lambda: 0.12 },
  { id: "handy", name: "Handy (Telefonat)", lambda: 0.17 },
  { id: "mikrowelle", name: "Mikrowellenherd", lambda: 0.12 },
  { id: "radar", name: "Radar im Auto", lambda: 0.004 },
  { id: "mensch", name: "Mensch (Körperwärme)", lambda: 9.4e-6 },
  { id: "eiswuerfel", name: "Eiswürfel", lambda: 1.06e-5 },
  { id: "herdplatte", name: "Herdplatte, 60 °C", lambda: 8.7e-6 },
  { id: "fernbedienung", name: "TV-Fernbedienung", lambda: 9.4e-7 },
  { id: "ueberwachung", name: "Nachtsicht-Lampe", lambda: 8.5e-7 },
  { id: "lichtschranke", name: "Lichtschranke am Tor", lambda: 9.5e-7 },
  { id: "laser", name: "roter Laserpointer", lambda: 6.5e-7 },
  { id: "sonne", name: "Sonnenlicht", lambda: 5e-7 },
  { id: "schwarzlicht", name: "Schwarzlicht-Lampe", lambda: 3.65e-7 },
  { id: "sonnenbrand", name: "Sonnenbrand-UV", lambda: 3e-7 },
  { id: "zahnarzt", name: "Röntgen (Zahnarzt)", lambda: 2e-11 },
  { id: "kobalt", name: "Gammastrahler Kobalt-60", lambda: 1e-12 },
];

export const geraet = (id: GeraetId): Geraet => GERAETE.find((g) => g.id === id) as Geraet;

/** Die Energie je Teilchen verhält sich umgekehrt zur Wellenlänge: halbe Länge, doppelte Energie. */
export const energieFaktor = (lambdaAlt: number, lambdaNeu: number): number => lambdaAlt / lambdaNeu;

// ---------------------------------------------------------------------------------------------------------------
// Wärmestrahler

/** Strahlungskonstante in W/(m² K⁴). */
export const SIGMA = 5.670374e-8;
/** Die Konstante, die die Wellenlänge der stärksten Strahlung festlegt, in m·K. */
export const WIEN = 2.8978e-3;

export const kelvin = (celsius: number): number => celsius + 273.15;

/** Abgestrahlte Leistung je m² eines idealen Strahlers in W/m². */
export const leistung = (T: number): number => SIGMA * T ** 4;

/** Wellenlänge der stärksten Strahlung in m. */
export const lambdaMax = (T: number): number => WIEN / T;

// ---------------------------------------------------------------------------------------------------------------
// Strahlungsbilanz

/** Mittlere Einstrahlung der Sonne auf die Erde je m² Erdoberfläche in W/m² (ein Viertel von 1361). */
export const SONNE = 340;
/** CO₂-Gehalt vor der Industrie in ppm. */
export const PPM0 = 280;
/** Rückstrahlvermögen der Erde heute. */
export const ALBEDO0 = 0.3;
/** Anteil der Erwärmung je Runde, den die Erde dem Gleichgewicht näher kommt. */
export const RUNDEN_ANTEIL = 0.5;
/** Nach so vielen Runden ist die Erde bis auf 2 % am Gleichgewicht. */
export const RUNDEN = 6;

/** Der Anteil der Wärmestrahlung vom Boden, den die Lufthülle zurückhält (Lehrmodell mit einer Schicht). */
export function anteilLuft(ppm: number): number {
  return Math.min(0.95, Math.max(0.2, 0.76 + 0.074 * Math.log(ppm / PPM0)));
}

export interface Lage {
  albedo: number;
  /** Ob eine Lufthülle da ist. */
  luft: boolean;
  ppm: number;
}

/** Die Aufnahme der Erde in W/m². */
export const aufnahme = (albedo: number): number => SONNE * (1 - albedo);

/** Die Temperatur der Erdoberfläche im Gleichgewicht in K. */
export function gleichgewicht(l: Lage): number {
  const e = l.luft ? anteilLuft(l.ppm) : 0;
  return ((2 * aufnahme(l.albedo)) / (SIGMA * (2 - e))) ** 0.25;
}

/** Die Temperatur nach `ms` Millisekunden Echtzeit, ausgehend von `T0`: je Runde (2 s) die Hälfte des Rests. */
export const temperaturBei = (T0: number, Tziel: number, ms: number): number =>
  Tziel + (T0 - Tziel) * (1 - RUNDEN_ANTEIL) ** (Math.max(0, ms) / RUNDE_MS);

export interface Fluesse {
  /** Einstrahlung der Sonne. */
  ein: number;
  reflektiert: number;
  aufgenommen: number;
  /** Strahlung des Bodens. */
  boden: number;
  /** Von der Lufthülle aufgenommen, nach unten (Gegenstrahlung) und nach oben abgegeben. */
  luftAuf: number;
  gegen: number;
  luftOben: number;
  /** Direkt durch die Lufthülle ins All. */
  durch: number;
  /** Alles, was die Erde ins All abgibt. */
  allAus: number;
}

/** Alle Pfeile bei Bodentemperatur `T`. */
export function fluesse(l: Lage, T: number): Fluesse {
  const e = l.luft ? anteilLuft(l.ppm) : 0;
  const boden = leistung(T);
  return {
    ein: SONNE,
    reflektiert: SONNE * l.albedo,
    aufgenommen: aufnahme(l.albedo),
    boden,
    luftAuf: e * boden,
    gegen: (e / 2) * boden,
    luftOben: (e / 2) * boden,
    durch: (1 - e) * boden,
    allAus: (1 - e) * boden + (e / 2) * boden,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Kipplandschaft: V(x) = x⁴/4 − x²/2 − f·x, die Kugel rollt nach −V'(x) = f + x − x³

/** Der Regler geht von 0 bis 10; bei 8 verschwindet die linke Mulde, bei 2 die rechte. */
export const REGLER_MAX = 10;
export const KIPP_AUF = 8;
export const KIPP_AB = 2;
const FALTE = 2 / (3 * Math.sqrt(3));

/** Die Kraft f, die der Regler auf die Landschaft gibt. */
// Die Falte liegt bei 7,9 und 2,1, damit die Kugel bei 8 und bei 2 sicher kippt.
export const antrieb = (regler: number): number =>
  ((regler - REGLER_MAX / 2) * FALTE) / (REGLER_MAX / 2 - KIPP_AB - 0.1);

/** Die Höhe der Landschaft an der Stelle x. */
export const hoehe = (x: number, regler: number): number => x ** 4 / 4 - x ** 2 / 2 - antrieb(regler) * x;

/** Eine Modellzeiteinheit dauert so viele ms Echtzeit. */
export const KIPP_MS = 500;
const DT = 0.01;

/**
 * Die Bahn der Kugel von `x0` bei dieser Reglerstellung bis sie ruht: ein Wert je 0,01 Modellzeit.
 * Echtzeit: der n-te Wert gilt bei n · 0,01 · KIPP_MS ms.
 */
export function bahn(x0: number, regler: number): number[] {
  const f = antrieb(regler);
  const liste = [x0];
  let x = x0;
  for (let i = 0; i < 4000; i++) {
    const dx = (f + x - x ** 3) * DT;
    x += dx;
    liste.push(x);
    if (Math.abs(dx) < 1e-5) break;
  }
  return liste;
}

/** Die Stelle der Kugel nach `ms` Millisekunden Echtzeit. */
export function kugelBei(b: readonly number[], ms: number): number {
  const i = Math.min(b.length - 1, Math.floor(Math.max(0, ms) / (DT * KIPP_MS)));
  return b[i] as number;
}

export const dauerBahn = (b: readonly number[]): number => (b.length - 1) * DT * KIPP_MS;

export type Mulde = "links" | "rechts";

/** In welcher Mulde die Kugel nach einer Folge von Reglerstellungen liegt; sie beginnt links. */
export function muldeNach(verlauf: readonly number[], start: Mulde = "links"): Mulde {
  let m = start;
  for (const r of verlauf) {
    if (m === "links" && r >= KIPP_AUF) m = "rechts";
    else if (m === "rechts" && r <= KIPP_AB) m = "links";
  }
  return m;
}

/** Das Ruhelage-x der Mulde bei dieser Reglerstellung. */
export function ruhelage(m: Mulde, regler: number): number {
  const b = bahn(m === "links" ? -1.1 : 1.1, regler);
  return b[b.length - 1] as number;
}

// ---------------------------------------------------------------------------------------------------------------
// Beschriftungen ohne Überlappung

/**
 * Verteilt Beschriftungen entlang einer Achse so, dass zwischen zwei Nachbarn mindestens `abstand` liegt; die
 * Reihenfolge bleibt. Alle Werte bleiben in [von, bis].
 */
export function entzerren(pos: readonly number[], abstand: number, von: number, bis: number): number[] {
  const index = pos.map((_, i) => i).sort((a, b) => (pos[a] as number) - (pos[b] as number));
  const aus = Array.from({ length: pos.length }, () => 0);
  let vorher = von - abstand;
  for (const i of index) {
    vorher = Math.max(pos[i] as number, vorher + abstand, von);
    aus[i] = vorher;
  }
  let nachher = bis + abstand;
  for (const i of [...index].reverse()) {
    nachher = Math.min(aus[i] as number, nachher - abstand, bis);
    aus[i] = nachher;
  }
  return aus;
}

// ---------------------------------------------------------------------------------------------------------------
// Wärmestrahler: Anzeige

/** Die Dauer des Ablaufs „Temperatur ändert sich“ in ms Echtzeit. */
export const LAUF_MS = 4000;

/** Die Temperatur nach `ms` Millisekunden Echtzeit, gleichmäßig von `T0` nach `T1` in `dauer` ms. */
export const laufT = (T0: number, T1: number, ms: number, dauer = LAUF_MS): number =>
  T0 + (T1 - T0) * Math.min(1, Math.max(0, ms / dauer));

const HOCH = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const hochzahl = (n: number): string =>
  String(n)
    .split("")
    .map((c) => HOCH[Number(c)] ?? c)
    .join("");

/** Eine Leistung in W/m² als Text: „524“ oder „6,4 · 10⁷“. */
export function leistungText(P: number): string {
  if (P < 10000) return String(Math.round(P));
  const e = Math.floor(Math.log10(P));
  return `${zahl(P / 10 ** e, 1)} · 10${hochzahl(e)}`;
}

/**
 * Plätze für die Beschriftungen „vorher“ und „nachher“ über zwei Zeigern einer Skala: mittig über dem Zeiger, aber
 * innerhalb von [min, max]. Würden sich die Wörter berühren, steht das rechte in einer zweiten Zeile darüber
 * (`reihe` 1). `x` ist die Mitte des Worts in px.
 */
export function paarPlaetze(
  xv: number,
  xn: number,
  breite = 56,
  min = 4,
  max = 356,
): { vorher: { x: number; reihe: number }; nachher: { x: number; reihe: number } } {
  const mitte = (x: number): number => Math.min(max - breite / 2, Math.max(min + breite / 2, x));
  const v = mitte(xv);
  const n = mitte(xn);
  const nah = Math.abs(v - n) < breite + 4;
  const vorherLinks = v <= n;
  return {
    vorher: { x: v, reihe: nah && !vorherLinks ? 1 : 0 },
    nachher: { x: n, reihe: nah && vorherLinks ? 1 : 0 },
  };
}
