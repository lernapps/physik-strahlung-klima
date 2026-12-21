import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Eine Einheit weiter ist zehnmal so viel“, wie von Zentimeter zu Millimeter
  "einheit-umrechnen": (w) => Number(w["x"]) * 10,
  // „Die kürzere Welle trägt weniger Energie“: das Verhältnis der Längen, aber andersherum
  "energie-faktor": (w) => {
    const p = w["p"] as { a: number; b: number };
    return p.b / p.a;
  },
  // „Der SAR-Wert ist schon die Prozentzahl“, ohne den Grenzwert zu kennen
  "sar-prozent": (w) => Number(w["s"]) * 100,
};
export default naiv;
