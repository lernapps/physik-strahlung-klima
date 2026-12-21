import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Die größere Zahl ist die höhere Temperatur“, ohne °C und K zu unterscheiden: 300 K ist mehr als 40 °C
  "kelvin-vergleich": (w) => {
    const p = w["p"] as { theta: number; tb: number };
    return p.theta > p.tb ? "Körper A" : "Körper B";
  },
  // „Die Fläche mit dem kleineren Rückstrahlvermögen nimmt mehr auf“, ohne zu beachten, wie viel auftrifft
  "flaechen-vergleich": (w) => {
    const p = w["p"] as { aA: number; aB: number };
    return p.aA < p.aB ? "Fläche A" : "Fläche B";
  },
  // „Das Verhältnis der Rückstrahlvermögen ist das Verhältnis der Aufnahmen“: Aufgenommen wird aber der Rest
  "schmelzen-aufnahme": (w) => {
    const p = w["p"] as { a1: number; a2: number };
    return p.a1 / p.a2;
  },
  // „Zehn Hundertstel Albedo sind ein Kelvin“: eine Zahl aus dem Alltag statt der Messung am Regler der Seite
  "albedo-temperatur": (w) => {
    const p = w["p"] as { a1: number; a2: number };
    return (p.a1 - p.a2) * -10;
  },
};
export default naiv;
naiv;
