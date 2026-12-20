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
