// Beispiel für den Aufbau einer Datei je Kapitel: `test/naiv/<kapitel>.ts`, Standardexport = Zuordnung Block-ID → Löser.
// Die Datei beginnt mit `_`, damit der Test sie überspringt. Der Löser rechnet nach Alltagsregeln ohne die Seite und
// muss auf den meisten Seeds (mindestens 70 %) falsch liegen.
import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Gleich viel Länge, gleich viel Energie“, ohne die Regel der Seite
  "block-id": (w) => Number(w["lambdaA"]) / Number(w["lambdaB"]),
};
export default naiv;
