import type { NaivEintrag, Wert } from "./typ.ts";

const p = (w: Record<string, Wert>): Record<string, Wert> => w["p"] as Record<string, Wert>;

const naiv: Record<string, NaivEintrag> = {
  "kelvin-vergleich": {
    // „Die größere Zahl ist die höhere Temperatur“, ohne °C und K zu unterscheiden
    "nach den Zahlen": (w) => p(w)["roh"] as Wert,
    // Die Reihenfolge des Textes
    "wie im Text": () => ["Körper A", "Körper B", "Körper C"],
  },
  "flaechen-vergleich": {
    // „Wo mehr auftrifft, wird mehr aufgenommen“
    "nach der Einstrahlung": (w) => p(w)["nachE"] as Wert,
    // „Die Fläche mit dem kleineren Rückstrahlvermögen nimmt mehr auf“
    "nach dem Rückstrahlvermögen": (w) => p(w)["nachA"] as Wert,
    "wie im Text": () => ["Fläche A", "Fläche B", "Fläche C"],
  },
  "schmelzen-aufnahme": {
    // „Das Verhältnis der Rückstrahlvermögen ist das Verhältnis der Aufnahmen“: Aufgenommen wird aber der Rest
    "Albedos geteilt": (w) => Number(p(w)["a1"]) / Number(p(w)["a2"]),
    // „Vorher durch nachher“ beim richtigen Anteil
    "vorher durch nachher": (w) => (1 - Number(p(w)["a1"])) / (1 - Number(p(w)["a2"])),
  },
  "albedo-temperatur": {
    // „Ein Hundertstel Albedo ist ein Kelvin“ mit der Richtung des Alltags (heller heißt kälter)
    "1 K je Hundertstel": (w) => (Number(p(w)["a1"]) - Number(p(w)["a2"])) * 100,
    // „Zehn Hundertstel Albedo sind ein Kelvin“
    "1 K je Zehntel": (w) => (Number(p(w)["a1"]) - Number(p(w)["a2"])) * 10,
  },
};
export default naiv;
