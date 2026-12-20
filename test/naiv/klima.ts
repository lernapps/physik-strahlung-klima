import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Die größere Zahl ist die höhere Temperatur“, ohne °C und K zu unterscheiden: 300 K ist mehr als 40 °C
  "kelvin-vergleich": (w) => {
    const p = w["p"] as { theta: number; tb: number };
    return p.theta > p.tb ? "Körper A" : "Körper B";
  },
  // „Zurückgeworfen und aufgenommen sind dasselbe“: der zurückgeworfene Teil statt des Rests
  "flaeche-aufnahme": (w) => Number(w["E"]) * Number(w["a"]),
};
export default naiv;
