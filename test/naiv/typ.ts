/** Die gezogenen Werte eines generated-Blocks: Zahlen, Texte und Datensätze. */
export type Wert = number | string | boolean | Wert[] | { [feld: string]: Wert };
/** Ein naiver Löser: rechnet nach einer Alltagsregel ohne Seitenwissen und gibt die Antwort des Blocks zurück. */
export type Naiv = (werte: Record<string, Wert>) => Wert;
/** Ein Löser oder mehrere, je mit Namen der Alltagsregel. Jeder einzelne muss auf mindestens 70 % falsch liegen. */
export type NaivEintrag = Naiv | Record<string, Naiv>;
