---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Explainer „Unsichtbare Strahlung und Klima“ (Issue lernapps/apps#371, Epic #376), Strang `physik/elektromagnetische-strahlung`. Nur Deutsch, Anrede „du“.

## Curriculum

Physik, Klasse 9 bis 10, gymnasiale Sek I. `wahrnehmungsgrenzen` steht auf der Karte in 7-8 und ist hier die erste Seite (Ausnahme laut Issue). Ein Lehrplan ist nicht nötig: Die Karte (`map/physik.yaml` in lernapps/apps, Stand nach #1734) gibt Bausteine und Reihenfolge; ihre Quellen sind KMK 2024, BY LehrplanPLUS, NW KLP 2019 und HE KC 2011. Kein Material des Owners.

## Competencies

Kapitel `spektrum` „Das elektromagnetische Spektrum“:
- `recap-licht` (Recap): `geradlinige-lichtausbreitung` (lehrt physik-licht).
- `sensoren`: `wahrnehmungsgrenzen`, „Ich kann erklären, welche Strahlung Lebewesen wahrnehmen und welche nur Sensoren erfassen, zum Beispiel Wärmestrahlung.“
- `wellenlaenge`: `wellenlaenge`, „Ich kann Strahlung mit ihrer Wellenlänge beschreiben.“
- `spektrum`: `elektromagnetisches-spektrum`, „Ich kann das elektromagnetische Spektrum nach der Wellenlänge ordnen …“
- `mobilfunk-roentgen`: `mobilfunkstrahlung-roentgenstrahlung`, „Ich kann Nutzen und Risiken von Mobilfunkstrahlung und Röntgenstrahlung vergleichen.“

Kapitel `klima` „Wärmestrahlung und Klima“:
- `recap-waerme` (Recap): `temperatur` (lehrt physik-energie), `absorption-emission-transmission` (lehrt physik-licht).
- `waermestrahlung`: „Ich kann Wärmestrahlung beschreiben und erklären, wie sie mit der Temperatur eines Körpers zusammenhängt.“
- `strahlungshaushalt`: `strahlungshaushalt-erde`, „… den Strahlungshaushalt der Erde beschreiben, auch das Rückstrahlvermögen von Flächen.“
- `treibhauseffekt`: „… den natürlichen und den menschengemachten Treibhauseffekt erklären.“
- `kippelemente`: „… erklären, was Kippelemente im Klimasystem sind, und ein Beispiel beschreiben.“

Die Übungs-IDs stehen in den Seiten (`src/<kapitel>/<seite>.yaml`, Abschnitt `uebung`), von leicht nach schwer geordnet:

- `sensoren`: unsichtbare-strahlung, sensor-waehlen (`SpektrumAufgabe` sensor), herdplatte-handykamera, waermebild-fenster (Fehler finden), sensor-forscherin (`SpektrumAufgabe` quelle).
- `wellenlaenge`: wellenlaenge-aussagen, wellenlaenge-messen (messen), einheit-umrechnen (generated, `src/data/einheitpaare.yaml`), skala-faktor (faktor), striche-zaehlen.
- `spektrum`: spektrum-aussagen, bereiche-ordnen, quellen-ordnen (ordnen), energie-faktor (generated, `src/data/wellenpaare.yaml`), tempo-strahlung.
- `mobilfunk-roentgen`: bfs-belege, ben-gleich-gefaehrlich, sar-prozent (generated), energie-ablesen (energie), handy-schlafzimmer.
- `waermestrahlung`: eiswuerfel-strahlt, heiss-und-kalt, kelvin-vergleich (generated, Ordnen von drei Körpern, `src/data/kelvinkoerper.yaml`), koerper-wellenlaenge, leistung-vorhersage (`WaermeAufgabe`, „Zusatz für Schnelle“).
- `strahlungshaushalt`: ausgleich-schritte, bilanz-lesen (`BilanzAufgabe` lesen, Überschuss in W/m²), flaechen-vergleich (Ordnen von drei Flächen, `src/data/flaechentripel.yaml`), schmelzen-aufnahme (`src/data/schmelzpaare.yaml`), albedo-temperatur (`src/data/albedotemp.yaml`), albedo-vorhersage (albedo, Abgabe im neuen Gleichgewicht in W/m²).
- `treibhauseffekt`: natuerlich-menschengemacht, kette-co2, treibhaus-oder-ozon, spanne-sensitivitaet, co2-vorhersage (verdopplung).
- `kippelemente`: kippen-aussagen, rueckkopplungen, kette-permafrost, spanne-groenland, kugel-rueckwaerts (`KippAufgabe`).

Die richtige Option einer Auswahlfrage steht an wechselnden Stellen und ist nie die längste (Skript-Prüfung beim Bau: Länge und Platz je Frage ansehen).

## Content structure

Eine Seite je Baustein. Abschnitts-IDs auf allen Lernseiten: `einstieg` (Titel „Ausprobieren“, nur wo etwas bedient wird), `erklaerung`, `uebung`. Höchstens 350 Wörter Lesetext je Seite. Recap-Seiten haben einen Selbsttest und keine neuen Inhalte. Jede Seite hat mindestens vier Übungen, mindestens eine davon eine Komponente, höchstens drei Auswahlfragen. Die Reihenfolge der Seiten folgt `requires` der Karte.

## Terminology

Spektrum-Leiste (die Skala von Radio bis Gamma, kurze Wellen oben), Bereich (Band: Radiowellen, Mikrowellen, Infrarot, sichtbares Licht, Ultraviolett, Röntgen, Gamma), Wellenlänge (Abstand von Wellenberg zu Wellenberg), Sensor, Strahlungsbilanz, Wärmestrahler, Albedo (Rückstrahlvermögen). „Energie je Teilchen“ für die Energie eines Lichtteilchens (Photon). Temperatur in Kelvin erst ab `waermestrahlung`. Einheiten: pm, nm, µm, mm, m, km; W/m²; K und °C; ppm. Nicht verwendet: „Strahlung“ im Sinn von Radioaktivität (gehört zu lernapps/physik-radioaktivitaet), „Elektrosmog“, Urteile zu Röntgen (Nutzen und ein Satz: „energiereich, schädigt Zellen“). Ein Urteil fällt nur zum Mobilfunk.

## Exercise patterns

Jede Übungskomponente hat einen Seed, sendet `answer`, hat `describe`, `reason` ohne Lösung und exportiert `naiv(task)`
(die Alltagsregel) und, wo es mehrere gibt, `naive` (Name → Regel). Der Test ruft `pruefeNaiv` aus
`test/naivPruefung.ts`: Jede Regel und jede feste Antwort (jede Option) liegt auf mindestens 70 % der Nummern 1 bis 67
falsch. Jeder `generated`-Block hat seine Regeln in `test/naiv/<kapitel>.ts`; `test/naiv.test.ts` ergänzt feste
Antworten (Auswahl) oder größte und erste Zahl des Aufgabentexts und prüft einen Bestand von mindestens 67 Aufgaben.
Folge: Auswahl nur mit mindestens vier gleich verteilten Antworten; sonst Zahl, Ordnen oder eine Antwort je Schritt.
Die Rückmeldung nennt den Gedanken der Seite, nie die Gegenantwort („Prüfe das Vorzeichen“ verrät die Lösung).
Abschnitte heißen in Rückmeldungen mit ihrem Titel („im Abschnitt „Ausprobieren““). Tabelle der Muster der ersten
Version: `.vibe/plans/01-physik-strahlung-klima.md`, „Content method“.

- Sensor wählen: `SpektrumAufgabe`, art `sensor`; „Strahlung X“ ohne Quellennamen auf der Leiste ohne Bereichsnamen
  (`ohneBereich`), fünf Antworten im Takt von 20. Umkehrung: art `quelle`, vier Strahlungen, ein Sensor (ohne
  Röntgenfilm: echter Film reagiert auch auf Licht und UV).
- Wellenlänge messen: art `messen`; Wellenbild mit Lineal.
- Faktor an der Skala: art `faktor` und `energie`; zwei Marken, Zehnerstriche.
- Reihenfolge: art `ordnen`.
- Vorhersage Temperatur: `WaermeAufgabe`, art `vorhersage`.
- Bilanz lesen (Überschuss in W/m²), Vorhersage Albedo (Abgabe im neuen Gleichgewicht in W/m²), Vorhersage CO₂ (K):
  `BilanzAufgabe`, art `lesen`, `albedo`, `verdopplung`; alle mit Zahlenfeld.
- Kugel rückwärts: `KippAufgabe`, art `rueckwaerts`; Zustand A oder B nach jeder der drei Stellungen (acht Folgen).
- Zahlenfelder lesen Komma, Punkt, „+“, „−“ (U+2212) und eine Einheit dahinter (`liesZahl`).

Regeln für jede neue Übung: keine Zahl der Zeichnung im Aufgabentext; Rückmeldung nennt den Fehler und den Weg, nie das Ergebnis; falsche Optionen sind echte Fehlvorstellungen und gleich lang; Animationen laufen in Echtzeit und bleiben stehen; unter `prefers-reduced-motion` ein Standbild; Messgeräte zeigen Zeiger und Skala; Schrift mindestens 11 px bei 360 px.

## Components

Jede interaktive Komponente wird beim ersten Einsatz mit einer kleinen Geschichte eingeführt (vor dem Bedienen), dann
folgt, was man sieht und was man bedient. Überall gleiche Bedienung, Begriffe und Beschriftung:

| Komponente | Bedienung | Begriffe | Beschriftung | Einführung (Geschichte) |
|---|---|---|---|---|
| `Spektrum` art `baender` (Spektrum-Leiste) | Sensoren als Kästchen zuschalten | Bereich, Fenster des Auges, Quelle, Sensor | Zeilen Gamma bis Radiowellen, „kürzere Wellen ↑“, ◆ Quelle, ● erfasst, ○ nicht erfasst, „Sensor: …“; in Aufgaben „Bereich ?“ | `sensoren`: Fernbedienung, die Handykamera zeigt das Lämpchen |
| `Spektrum` art `welle` (Wellenbild mit Lineal) | nichts, ablesen | Wellenberg, Wellental, Wellenlänge | Lineal in cm, Punkte an Bergen und Tälern | `wellenlaenge`: Seil schwingen, Foto mit Lineal |
| `Spektrum` art `skala` (Skala der Leiste) | Regler „dein Wert“ | Skala, Strich (Faktor 10), Einheit | 1 pm bis 1 km an jedem dritten Strich, ○ dein Wert, ◆ Geräte; mit `energie` Pfeil „mehr Energie je Teilchen“ | `wellenlaenge`: Ameise, Haus und Berg auf einem Blatt |
| `Waermestrahler` | Regler in K, Knöpfe Eiswürfel bis Sonne | Wärmestrahler, Temperatur in K, Leistung je m², stärkste Wellenlänge | zwei Zeiger-Skalen in Zehnerschritten | `waermestrahlung`: Herdplatte, erst warm, dann rot |
| `Strahlungsbilanz` | Regler Albedo (`strahlungshaushalt`) oder CO₂ (`treibhauseffekt`) | Strahlungsbilanz, Rückstrahlvermögen (Albedo), Gleichgewicht, Runde, Gegenstrahlung | Pfeile Sonne, zurück, Erde (ohne Luft) oder Boden, ins All, Luft ↓; Skala „Temperatur der Erdoberfläche in °C“; „Runde n von 6“ | `strahlungshaushalt`: Konto, die Sonne zahlt ein, die Erde gibt aus; `treibhauseffekt` nutzt das Konto weiter |
| `Kipplandschaft` | Regler 0 bis 10 | Kipplandschaft, Zustand A und B, Schwelle, Mulde | „Zustand A“, „Zustand B“, Regler „… von 10“ | `kippelemente`: Eierschachtel mit zwei Mulden und Murmel |
| `SpektrumAufgabe`, `WaermeAufgabe`, `BilanzAufgabe`, `KippAufgabe` | Auswahl, Zahlenfeld oder Antippen; „Prüfen“ von der Laufzeit | wie ihre Anzeige | wie ihre Anzeige; Marken „vorher“, „nachher“ | auf der Seite ihrer Anzeige, nach deren Geschichte |

Was eine Komponente zeigt, kommt auf ihrer Seite vor: keine Zeile der Leiste ohne Erwähnung, keine Legende für nicht
Gezeigtes. Sensor-Namen: Handykamera (in dieser App eine, die nahes Infrarot zeigt), Wärmebildkamera, UV-Testkarte,
Röntgenfilm in Hülle.

## Figures

Alle Zeichnungen sind Komponenten oder eigene SVG, ohne eigene Farben (nur die Variablen der Laufzeit), Unterscheidung durch Form, Strichart, Muster und Beschriftung. Die Leiste steht aufrecht, kurze Wellen oben, Zehnerstriche beschriftet mit 1 pm, 1 nm, 1 µm, 1 mm, 1 m, 1 km. Das Wellenbild ist nicht maßstäblich (sagt die Seite). Schrift 14 px im viewBox (bei 360 px etwa 11,5 px). Jede Komponente hat einen `nojs`-Text und `describe`.

Anzeige-Komponenten (alle in `src/components/`, Rechnung in `Strahlung.ts`):
- `Spektrum`: `art` `baender` (Bereiche als Liste, ◆ Quelle, ● erfasst, ○ nicht erfasst, Sensoren zuschaltbar), `skala` (1 pm bis 1 km, Zehnerstriche, Marken, Regler mit Wellenbild, Pfeil Energie nur mit `energie`), `welle` (Wellenbild mit Lineal in cm). Geräte und Sensoren: Ids aus `GERAETE` und `SENSOREN`.
- `Waermestrahler`: Regler und Knöpfe für Körper, zwei logarithmische Zeiger-Skalen (Leistung je m², stärkste Wellenlänge).
- `Strahlungsbilanz`: `luft` aus oder an, Regler Albedo und CO₂ (in Verdopplungen), Pfeile mit Dicke und Zahl, Thermometer; nach einer Änderung läuft die Temperatur in Echtzeit ins Gleichgewicht (Runde 2 s, 6 Runden).
- `Kipplandschaft`: Kugel in zwei Mulden, Regler 0 bis 10; die linke Mulde verschwindet bei etwa 8, die rechte bei etwa 2; eine Modellzeiteinheit dauert 0,5 s.

## Sources

BfS, Mobilfunk: „Wirkungen“, „Vorsorge“, „SAR-Werte von Handys“ (bfs.de, geöffnet). Armstrong McKay et al. 2022, Science 377, eabn7950 (Schwellen und Spannweiten der Kippelemente; Werte über die Tabelle der englischen Wikipedia gelesen, das PDF selbst nicht). IPCC AR6 WGI 2021 (Klimasensitivität 3 K, wahrscheinlich 2,5 bis 4 K; 1,1 K Erwärmung 2011 bis 2020 gegenüber 1850 bis 1900): von ipcc.ch nicht abrufbar (HTTP 403), aus der Kenntnis des Berichts, ungeprüft. Gerundete Lehrbuchwerte für Wellenlängen der Geräte, Albedo, Solarkonstante. Keine Fremdtexte, keine Bilder Dritter.

## Adding a chapter or round

1. Bausteine und `requires` in `map/physik.yaml` lesen; Karte nicht ändern (Auffälligkeiten als Kommentar in lernapps/apps#679).
2. Ordner `src/<kapitel>/` mit `chapter.yaml`, Kapitel in `src/app.yaml` eintragen, Seiten mit `competencies`.
3. Geräte, Sensoren und Bänder stehen in `src/components/Strahlung.ts`; neue Daten dort ergänzen, nicht in Seiten.
4. Übungen aus den Mustern; je Komponente Test mit naivem Löser, je `generated`-Block ein Eintrag in `test/naiv/`.
5. `npx vp check --fix`, `npx --no -- lernapps check`, `npx --no -- lernapps screenshots`, Laientest (Brief in lernapps-learner-check), Bericht in `.vibe/laientest.md`.

## Rules learned from mistakes

- Aus `physik-bewegung-kraft` (.vibe/laientest.md): Zahlen der Zeichnung nicht in den Aufgabentext; Rückmeldung nennt nie das Ergebnis; Optionen gleich lang und die richtige nicht immer an derselben Stelle; Digitalanzeige nur, wenn das Ablesen nicht der Zweck ist; Zeitmarken und Beschriftungen bei 360 px prüfen.
- Ein boolescher Prop einer Komponente ist ohne Angabe `false` (Vue). Darum heißen „aus“-Schalter `ohneWerte`, `ohneWert`: Der Standard zeigt die Zahlen. (Fehler beim Bau: `zeigeWerte !== false` zeigte nie etwas.)
- Eine Zeichnung mit Beschriftungen prüft man bei 360 px für 10 Aufgaben je Komponente, nicht nur für die erste (Überlappung von „vorher“ und „nachher“, abgeschnittene Namen).
- Ein Wert im YAML einer Tabelle mit Komma (`0,01`) steht in Anführungszeichen, sonst teilt YAML die Zelle.
- `git commit` in dieser Umgebung braucht `-c commit.gpgsign=false` (GPG nicht verfügbar).
- Runde 2: Eine Leiste mit Bereichsnamen und Quellen mit sprechenden Namen machte die Sensor-Aufgabe zur Wortsuche; die
  Aufgabe zeigt darum Zeilen ohne Namen. Eine richtige Option, die wörtlich im Text steht, ist Abschreiben: einen neuen
  Fall wählen (Fenster im Wärmebild eines Hauses).
- Zuordnungen: rechte Seiten höchstens etwa 35 Zeichen, sonst schneidet das Auswahlfeld bei 360 px ab.
- Eine Geschichte kostet Wörter: Höchstens 350 Wörter je Seite gelten weiter (Hinweis `explainer-text-load`).
