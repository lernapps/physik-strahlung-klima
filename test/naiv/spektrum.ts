import type { NaivEintrag } from "./typ.ts";

type Einheit = { x: number; von: string; nach: string };
const LEITER = ["pm", "nm", "µm", "mm", "m"];
const stufen = (p: Einheit): number => LEITER.indexOf(p.nach) - LEITER.indexOf(p.von);

const naiv: Record<string, NaivEintrag> = {
  "einheit-umrechnen": {
    // „Eine Einheit weiter ist tausendmal so viel“, ohne auf die Richtung zu achten
    "immer mal 1000": (w) => (w["p"] as Einheit).x * 1000,
    // „Eine Einheit weiter ist zehnmal so viel“, wie von Zentimeter zu Millimeter
    "mal 10 je Stufe": (w) => {
      const p = w["p"] as Einheit;
      return p.x / 10 ** stufen(p);
    },
    // Richtung richtig, aber immer nur ein Tausenderschritt
    "ein Tausenderschritt": (w) => {
      const p = w["p"] as Einheit;
      return stufen(p) > 0 ? p.x / 1000 : p.x * 1000;
    },
  },
  "energie-faktor": {
    // „Die längere Welle trägt mehr Energie“: Umrechnen gelingt, die Richtung ist die des Alltags (größer heißt mehr)
    "längere Welle, mehr Energie": (w) => {
      const p = w["p"] as { a: number; b: number };
      return Math.round((p.b / 1000 / p.a) * 100) / 100;
    },
    // Zahlen ohne Einheiten verglichen, größere durch kleinere
    "Zahlen geteilt": (w) => {
      const p = w["p"] as { a: number; b: number };
      return Math.max(p.a, p.b) / Math.min(p.a, p.b);
    },
  },
  // „Der SAR-Wert ist schon die Prozentzahl“, ohne den Grenzwert zu kennen
  "sar-prozent": (w) => Number(w["s"]) * 100,
};
export default naiv;
