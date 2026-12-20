# Laientest und Fachprüfung

Prüfer: frische Sub-Agenten, die den Code nicht geschrieben haben. Der Laie ist ein Schüler der Klasse 9, der Lichtstrahlen, Temperatur in °C und den Alltag kennt, sonst nichts. Er löst zuerst nur die Übung (je Zeichnungs-Komponente 5 Aufgaben), liest danach die Seite und prüft bei 360 px und 1280 px. Er liest keinen Quelltext. Brief und Rohberichte liegen in `/tmp` (`laientest-brief-N.md`, `laientest-bericht-N.md`, `fachpruefung-bericht.md`); dieser Bericht fasst sie zusammen.

## Runde 1: erste Seite des Kapitels 1 (`spektrum/sensoren`)

Der Prüfer hat versehentlich Lösungen aus dem HTML-Quelltext gelesen (die Lösungen stehen dort für den Tutor); seine Zahlen zu „ohne Seite gelöst“ sind darum Vermutungen. Der Brief für die folgenden Runden verbietet das Lesen des Quelltexts.

Funde und was daraus wurde:

| Fund | Maßnahme |
|---|---|
| Sensor-Aufgabe: Mensch und Eiswürfel → Wärmebildkamera, Radar und WLAN → „keiner“ wurden aus dem Alltag oder an der Option „keiner der vier“ erkannt (4 von 5 Seeds). | Die Menge der Quellen ist neu: Mensch, Handy, Radiosender und Sonnenbrand sind raus. Es bleiben Fernbedienung, Nachtsicht-Lampe und Lichtschranke (alle drei Handykamera, nicht Wärmebildkamera), Eiswürfel und Herdplatte (Wärmebildkamera), Schwarzlicht (UV), Radar und WLAN („keiner“, nur zwei von acht). Der naive Löser („Infrarot ist Wärme“) liegt auf 75 % der Seeds falsch. |
| Alle Punkte waren vor dem Einschalten eines Sensors gefüllt, der Text sagte aber „gefüllt heißt erfasst“. | Ohne Sensor steht eine Raute ◆ (Quelle), mit Sensor ● erfasst und ○ nicht erfasst; der Text erklärt alle drei. |
| „Wellenlänge“, „Energie je Teilchen“ standen vor der Erklärung (Rand der Leiste, Kasten „Worum geht es?“). | Der Rand nennt die Energie nur dort, wo die Seite sie erklärt (`energie`); der Einstieg erklärt „Welle“ und „Sensor“ in einem Satz; der Kasten des Starts ist ohne Fachwörter. |
| Rückmeldung nannte „8 bis 14 µm“, µm ist auf der Seite nicht erklärt. | Die Rückmeldung nennt den Bereich („äußerer Teil des Infrarots, die Wärmestrahlung“), keine Zahl. |
| Die Übung nutzt Quellen (Nachtsicht-Lampe, Radar), die oben nicht standen; Mikrowellen haben keinen Sensor, das stand nirgends. | Beide stehen in der Leiste des Einstiegs; der Text sagt, dass kein Sensor der Tabelle Mikrowellen erfasst. |
| Textaufgaben: Rückmeldung nach „Prüfen“ allgemein (Laufzeit des Explainers). | Bleibt: Die Laufzeit zeigt nach „Prüfen“ nur den Hinweis, die Erklärung je Option kommt mit „Lösung“. Nicht Sache dieser App. |
| `select.explainer-tutor-select` ragt bei 360 px 7 px über den Rand. | Bleibt: Laufzeit des Explainers, schon in lernapps/physik-bewegung-kraft bekannt. |

## Messung bei 360 px

Skript `/tmp/seeds.mjs`: je Zeichnungs-Komponente 10 Aufgaben, je Aufgabe Überlappung der Beschriftungen und kleinste Schriftgröße. Ergebnis nach der Überarbeitung: keine Überlappung, kleinste Schrift 11,56 px (alle 8 Seiten), kein waagerechtes Scrollen.

## Runde 2: Kapitel 1, vier Seiten (Rohbericht `/tmp/laientest-bericht-2.md`)

Der Prüfer las zuerst versehentlich `innerText` eines versteckten Elements und sah dadurch die Lösungen von zwei Auswahlfragen (Herdplatte, Ben); diese zählen nicht. Die Zeichnungs-Aufgaben sind zufällig und davon nicht betroffen.

Funde (ohne die Seite gelöst) und Maßnahmen:

| Fund | Maßnahme |
|---|---|
| Alle sechs Auswahlfragen mit einer Antwort: die richtige Option stand an erster Stelle; die Mehrfachfragen ebenso. Marie (Urteil) war die einzige lange Option. | Skript setzt die richtige Option an wechselnde Stellen (18 Fragen, nie immer die erste); Längen der Optionen angeglichen, die richtige ist nirgends mehr die längste. |
| Messen am Lineal 5 von 5: nur die Berge waren markiert, ablesen genügte. | Berge und Täler tragen gleiche Punkte. Wer nicht weiß, dass die Wellenlänge von Berg zu Berg geht, nimmt den Nachbarpunkt (die halbe Wellenlänge). |
| Faktor an der Skala 5 von 5 durch Zählen der Striche zwischen zwei beschrifteten Marken (1 nm, 1 µm). | In der Aufgabe trägt nur der Strich „1 m“ eine Beschriftung. Den Faktor „zehnmal je Strich“ liefert nur die Seite. Die Marken A und B wechseln, die Frage heißt „die längere wie die kürzere“; die Richtung ist nicht mehr zu erraten. |
| Energie-Faktor auf der Mobilfunk-Seite: Richtung geraten, Skala gelesen. | Wie oben; die Frage nennt die Strahlung mit der kürzeren Welle statt „A“. |
| Ordnen: Alltagswissen („Röntgen schädlich, Handy harmlos“). | Röntgen und Gamma sind aus dieser Aufgabe raus. Es werden zwei Quellen aus dem Funk-Bereich und zwei von Infrarot bis Ultraviolett geordnet. Der naive Löser („Gefährlichkeit“) liegt auf allen Seeds falsch. |
| Sensor „Schwarzlicht → UV-Testkarte“: der Titel verrät die Antwort. | Schwarzlicht ist aus der Aufgabe raus; für „keiner“ steht jetzt auch das Handy. |
| Rückmeldung „Einer der vier Sensoren erfasst …“ verriet, dass „keiner“ falsch ist; „Strahlung A liegt oben“ verriet die Richtung. | Beide Sätze sind neu: Sie nennen den Weg (Bereiche vergleichen), nicht das Ergebnis. |
| Wörter vor der Erklärung: Einheiten pm, nm, µm an der Skala, „Energie je Teilchen“, „elektromagnetisch“, „W“. | Die Einheiten stehen vor der Skala im Text; „Energie je Teilchen“ im Einstieg der Spektrum-Seite benannt; „elektromagnetische Strahlung“ eingeführt; ▤ ersetzt durch „Sensor:“. |
| „zweimal mal 10“ las sich wie 2 · 10 und passte zur falschen Option. | Satz neu: „zweimal der Faktor 10, also 10 · 10“. |
| Tabellen bei 360 px abgeschnitten (367 und 348 px); Zahl und Einheit am Zeilenende getrennt. | Spektrum-Tabelle mit zwei Spalten, Mobilfunk-Tabelle mit kürzeren Zellen; geschützte Leerzeichen zwischen Zahl und Einheit. |
| Warum hilft das Headset? Stand nicht da. | Ein Satz ergänzt. |
| Überlappende Beschriftungen („dein Wert“) und abgeschnittene Namen in der Leiste. | „dein Wert“ wird mit den anderen Marken entzerrt; Namen gekürzt; Schrift 14 px im Bild; Messung über 10 Aufgaben je Komponente: keine Überlappung, kleinste Schrift 11,56 px. |

Bleibt, mit Begründung:

- Die Rückmeldung nach „Prüfen“ bei Auswahlfragen ist kurz (Laufzeit des Explainers); die Erklärung je Option kommt mit „Lösung“.
- Die Lösungen stehen im ausgelieferten HTML in versteckten Elementen (für den Tutor); gehört zur Laufzeit des Explainers.
- Die Nummer „Aufgabe Nr.“ beginnt bei einer zufälligen Zahl; Laufzeit.
- Sensor-Aufgabe: „keiner der vier“ ist die richtige Antwort in drei von acht Fällen. Wer die Tabelle der Seite nicht kennt, kann sie durch Ausschließen erraten; die Seite sagt aber erst in der Erklärung, dass Mikrowellen keinen der vier Sensoren treffen.
