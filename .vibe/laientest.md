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

## Runde 3: Kapitel 2, vier Seiten (Rohbericht `/tmp/laientest-bericht-3.md`)

Der Prüfer sah vor der Wertung einmal mehrere zufällige Aufgaben der Seite „Wärmestrahlung“; gewertet wurden nur Läufe mit festem Startwert.

Ergebnis je Komponente (richtig ohne Raten): Strahler-Vorhersage 0 von 5, Kelvin-Vergleich 0 von 5, CO₂-Änderung in K 0 von 5, Kugel 0 von 5. Das sind die Aufgaben, die nur die Seite lehrt. Funde, mit Maßnahme:

| Fund | Maßnahme |
|---|---|
| Seite 2, Zeichnung „Sonne, zurück, Erde“: 5 von 5 durch Abziehen und Vergleichen. | Der Pfeil „zurück“ trägt jetzt das Rückstrahlvermögen (Albedo 0,30) statt der Zahl in W/m². Wer die Aufnahme bestimmen will, braucht die Regel „aufgenommen = Sonne mal (1 − Albedo)“. |
| Seite 2, „Aufnahme in W/m²“ (Prozentrechnung) und „Schnee gegen Wald“ (Alltag). | Beide ersetzt: Zwei Flächen mit verschiedenem Rückstrahlvermögen **und** verschiedener Einstrahlung (welche nimmt mehr auf? Der naive Löser „kleinere Albedo“ liegt immer falsch) und „Eisfläche schmilzt: wievielmal so viel Aufnahme?“ (Verhältnis von 1 − a; der naive Löser teilt die Albedos). |
| Seite 2, „Rückstrahlvermögen vorher/nachher“: Richtung aus dem Alltag („hell = kalt“), absurde Optionen. | Fünf Optionen: richtige Richtung mit richtigem Grund, richtige Richtung mit verdrehtem Grund („gibt mehr ab, als sie aufnimmt“), falsche Richtung, „gleich“, „endlos“. Die Richtung allein löst die Aufgabe nicht mehr. |
| Seite 2, Ordnen Eisfläche; Seite 3 Spanne; Seite 4 Spanne, Zuordnen, Ordnen: lösbar nach Wortlaut der Optionen. | Zuordnen und Ordnen sind neu: Rechte Seiten ohne Stichwort der linken, Ordnen am Beispiel Dauerfrostboden, das die Seite nicht beschreibt (Übertragen statt Wiedergeben). Die Aufgaben zur Spanne (Seite 3 und 4) bleiben: Sie prüfen, ob man eine Unsicherheit richtig liest, das verlangt der Auftrag; sie sind mit Sprachverständnis lösbar. Ebenso Seite 2 „Ordnen Eisfläche“ (die Kette ist die Begründung, die die Seite lehrt; man kann sie logisch erschließen). |
| Seite 3 „Welche Aussage passt zum Treibhauseffekt?“: einzige Option ohne FCKW oder Ozonloch. | Alle vier Optionen sind jetzt Aussagen über Strahlung; das Ozonloch kommt nur in einer vor. |
| Seite 1 Eiswürfel: absurde Optionen („nur über 100 °C“). | Echte Fehlvorstellungen: „strahlt nichts ab, nimmt nur Wärme auf“, „strahlt erst beim Schmelzen“, „strahlt Kälte ab“. |
| Wörter vor der Erklärung: „logarithmisch“, „Leistung je m²“, „ppm“, „Wärme-Infrarot“, Titel verrät die Regel. | „Zehnerschritte“ statt „logarithmisch“; „Leistung je m²“ erklärt; „ppm“ erklärt; „Wärme-Infrarot“ benannt; Abschnittstitel „Strahlung und Temperatur“. |
| Ein ● oben links in den Zeichnungen der Strahlungsbilanz ohne Erklärung. | Entfernt. |
| „Runden“ nicht in der Zeichnung; die Seite nennt nur „Runden zu je 2 s“. | Der Text sagt „sechs Runden zu je 2 s (zusammen 12 s)“; unter der Zeichnung steht „Runde n von 6“. |
| Tabelle Treibhauseffekt/Ozonloch bei 360 px 18 px abgeschnitten. | Kürzere Zellen. |
| „vorher“ und Achsentitel berühren sich bei 1280 px. | Achsentitel stehen unter der Skala. |
| Rückmeldung nennt die falsche Aussage der Mehrfachwahl wörtlich. | Bleibt: Die Laufzeit zeigt nach einer falschen Antwort die Erklärung jeder Option. |

Echtzeit (laut Prüfer gemessen): Strahler etwa 4 s, Strahlungsbilanz etwa 12 s (6 Runden zu 2 s), Kugel rollt über etwa 12 s bei drei Stellungen im Abstand von 6 s; das Bild bleibt am Ende stehen.

## Fachprüfung (Rohbericht `/tmp/fachpruefung-bericht.md`)

Prüferin: Sub-Agent in der Rolle einer Physiklehrerin der Klassen 9 und 10, mit der Prüfliste des Auftrags (Mobilfunk mit BfS, Kippelemente mit Armstrong McKay 2022 und IPCC AR6, Treibhauseffekt gegen Ozonloch). Sie hat die Quellen geöffnet (das PDF von Armstrong McKay, den IPCC-Summary, die BfS-Seiten). **Bestätigt:** alle fünf Zeilen der Kippelemente-Tabelle, 3 K Klimasensitivität (2,5 bis 4 K), 1,1 K Erwärmung 2011 bis 2020, SAR-Grenzwert 2 W/kg und die Erwärmung als gesicherte Wirkung beim BfS, das Verhältnis „rund zehn Milliarden“ (8,5·10⁹), alle Rechnungen von Wärmestrahler und Strahlungsbilanz.

Funde und Maßnahmen:

| Fund | Maßnahme |
|---|---|
| „Eis auf dem Meer“ ist kein Kippelement (Armstrong McKay führt das Sommer-Meereis wegen der fehlenden Schwelle nicht). | Zuordnung nennt jetzt die Westantarktis; der Text sagt, dass Meereis die Rückkopplung hat, aber kein Kippelement ist. |
| „Das Ozonloch hat mit dem Treibhauseffekt nichts zu tun“: FCKW sind selbst starke Treibhausgase. | „Anderes Problem: mehr UV, erwärmt die Erde nicht. Nur die FCKW gehören zu beidem.“ |
| 3 K je Verdopplung sind im Modell eingestellt, nicht berechnet; Gegenstrahlung im Bild kleiner als gemessen. | Ein Satz: im Modell eingestellt, das echte Klima hat weitere Rückkopplungen, die gemessene Gegenstrahlung ist größer. |
| 12 Sekunden bis zum Gleichgewicht ohne Abgrenzung zu Jahrzehnten bis Jahrhunderten. | Text und Zeichnung: „Eine Runde ist ein Rechenschritt, kein Jahr.“ |
| „Heute 1,1 K“ ist der Wert für 2011 bis 2020; 2024 etwa 1,5 K; Zusammenhang mit der Tabelle fehlte. | Beide Werte mit Jahr; der Text sagt, dass Grönland, Korallenriffe und Westantarktis schon in der Spanne liegen. |
| „Wärmestrahlung“ in zwei Bedeutungen (Bereich gegen Strahlung jedes Körpers). | Sensoren-Seite: „Wärme-Infrarot“ ist der Bereich, „Wärmestrahlung“ die Strahlung, die jeder Körper wegen seiner Temperatur abgibt. |
| Handykamera zeigt die Fernbedienung nicht bei jedem Handy. | „bei vielen Handys, oft nur die Selfie-Kamera“. |
| Dauer-Hinweis im Ben-Beispiel; Mobilfunk-Wellenlängen 10 bis 40 cm; Röntgen „schädigt“; Atlantikströmung ohne Selbstverstärkung; IPCC zur Atlantikströmung; Langzeit, Kinder und IARC fehlten. | „8 bis 40 cm“; „kann Zellen schädigen“; Salz-Rückkopplung im Zuordnungssatz; IPCC-Aussage zur Atlantikströmung; Absatz zu Langzeit, Kindern, IARC 2011 und „keine weiteren Maßnahmen nötig, Vorsorge ist ein Zusatz“. |
| Wärmestrahler-Aufgabe: die richtige Option war immer die größte Zahl. | Die Aufgabe hat jetzt ein Zahlenfeld; sie heißt „Zusatz für Schnelle“, denn die 16-fache Leistung geht über den Baustein hinaus. |
| Kelvin-Vergleich: „Körper B“ war nie richtig. | Fünf Paare mit „Körper B“ ergänzt; je Paar eine eigene Fehlantwort. |
| Schmelzen: Albedo des Schmelzwassers 0,4 bis 0,6 unrealistisch. | Neu 0,1 bis 0,3; Einheiten-Aufgabe nutzt Wärmestrahlung bei 8 bis 14 µm. |
| Unechte Distraktoren („ursache“ bei der Albedo); Rückmeldung der Sensor-Aufgabe nannte den Bereich und passte nicht zu Radar und WLAN. | „ursache“ entfernt; Rückmeldung nennt den Weg und passt zur Quelle. |
| Schwierigkeit stieg nicht (die schwerste Aufgabe stand vorn). | Auf allen acht Seiten sind die Aufgaben von leicht nach schwer geordnet. |

Bleibt, mit Begründung:

- **16-fache Leistung bei doppelter Temperatur in K (Seite Wärmestrahlung):** Die Prüferin sieht das über dem Baustein. Es bleibt als gekennzeichnete Zusatzaufgabe, weil der Auftrag „Temperatur gegen abgestrahlte Leistung“ ausdrücklich nennt; der Kern der Seite ist „heißer: mehr Leistung, kürzere Welle“.
- **Frage Handy neben dem Kopfkissen** nennt das BfS nicht als Fall; das Urteil folgt aus den BfS-Aussagen zu Abstand und Vorsorge. Die Aufgabe prüft das Urteilen mit Belegen und steht als letzte der Seite.
- **Ungeprüft laut Prüferin:** DIN-5031-Grenzen des Infrarots, Emissionsgrade, einzelne Albedo-Werte, der Ozon-Zeitverlauf. Alle Zahlen in `Strahlung.ts` sind gerundete Lehrbuchwerte.
- **`energie-ablesen` auf der Mobilfunk-Seite** nutzt zufällige Zehnerstriche statt Handy gegen Röntgen. Sie prüft den Faktor „je Strich zehnmal“; der Vergleich Handy gegen Röntgen steht in Tabelle und Text.

## Runde 4: Kapitel 1 nach der Überarbeitung (Rohbericht `/tmp/laientest-bericht-4.md`)

Der Prüfer las nur sichtbare Karten. Er sah auf der Seite `sensoren` den Reiter „Ausprobieren“ vor der Übung (der Reiter ist beim Laden offen); die Funde dort sind teils „aus der Seite“. Ergebnis ohne die Seite (richtig von 5): Skala „wievielmal so lang“ 0, SAR in Prozent 0, Energie-Faktor auf der Mobilfunk-Seite 0; µm in nm 5 von 5 (geraten, „mal 1000“ als Zehnerpotenz); Lineal 5 von 5 mit dem Wissen „Berg zu Berg“, das die Aufgabe nicht erklärt (sie soll das Wissen der Seite prüfen); Quellen antippen 4 von 5, davon nur zwei nicht erraten; Sensor-Zeichnung 5 von 5 und 4 von 5, davon 3 nicht erraten (Quellenliste aus dem Reiter gesehen).

| Fund | Maßnahme |
|---|---|
| „Mikrowellenherd“ in der Antipp-Aufgabe stand weder auf der Leiste noch in der Tabelle. „Lichtschranke am Tor“ stand nur in der Übung. | Beide stehen jetzt in den Leisten und im `nojs`-Text der Seiten; die Tabelle nennt „Mikrowellen (Handy, Herd)“. |
| „Was das heißt, steht unter der Leiste“ stimmte nicht. | Der Satz verweist auf den nächsten Abschnitt. |
| Die beschrifteten Marken liegen drei Striche auseinander, der Text sagte nur „zehnmal je Strich“. | Der Text sagt: „Beschriftet ist nur jeder dritte Strich: Von einer Beschriftung zur nächsten wird die Welle 1000-mal so lang.“ |
| „dein Wert“ stand weit vom offenen Ring. | Beschriftung „○ dein Wert“ nennt das Zeichen. |
| Auswahlfragen mit „Alles … nur …“ als Hinweis. | Die falsche Option heißt jetzt „Infrarot ist immer Wärmestrahlung, die man mit der Wärmebildkamera sieht.“ |
| Rückmeldung zu Lena nennt „10 · 10“; Tabelle der Mobilfunk-Seite bei 360 px 348 px breit. | Die Rückmeldung nennt nur den Fehler; die Tabellen aller Seiten sind bei 360 px so breit wie ihr Rahmen (Messung `table.scrollWidth`). |
| „Abstand“ (Marie) und „WHO“ standen nicht im Text. | Beide im Text. |
| „Gamma“ nie erklärt, keine Quelle. | Bleibt: Gamma ist Teil der Leiste (Auftrag: Radio bis Gamma) und steht in der Tabelle der Spektrum-Seite mit Beispiel; ein Urteil zu Gamma und Röntgen gehört in eine andere App. |

Bleibt, mit Begründung:

- Die Rückmeldung bei Mehrfachwahl („Prüfe jede Antwort noch einmal“) ist die der Laufzeit.
- Auswahlfragen mit klaren Signalen („Alles“, absurde Optionen) sind nicht ganz zu vermeiden; die Aufgaben, die die Regel der Seite prüfen (Skala, Energie-Faktor, SAR, Reihenfolge, Lineal), sind ohne die Seite nicht lösbar.

## Runde 5: Kapitel 2 nach der Überarbeitung (Rohbericht `/tmp/laientest-bericht-5.md`)

Der Prüfer las nur sichtbare Karten; bei einer Strukturabfrage sah er den versteckten Lösungsblock der Ordnen-Aufgabe auf der ersten Seite (sie zählt nur als schwacher Fund).

Ergebnis ohne die Seite: Kelvin-Vergleich 2 von 5 (beide Zufall), Zusatz „16-fach“ 0 von 5, Kugel 3 von 5 (Zufall, die Schwelle war unbekannt). **Funde:** (1) Seite „Strahlungshaushalt“: Zeichnung, Flächenvergleich, Schmelzen und Vorher/nachher waren 20 von 20 ohne Seite lösbar, weil „Rückstrahlvermögen“ und „zurück“ im Wort steht, dass es der zurückgeworfene Anteil ist und Prozentrechnung genügt. (2) Seite „Treibhauseffekt“: Die Erwärmung je Verdopplung (5 von 5) stand in der Frage der Nachbaraufgabe („3 K“). (3) Auswahl- und Ordnen-Aufgaben von Seiten 3 und 4 waren mit Wortwahl („genau“, „immer“) lösbar. (4) Die Ketten (Ordnen) sind durch die Reihenfolge der Sätze lösbar.

| Fund | Maßnahme |
|---|---|
| Seite „Strahlungshaushalt“ ohne Seite lösbar (Wort „Rückstrahlvermögen“). | Neue Aufgabe `albedo-temperatur`: „Das Rückstrahlvermögen ändert sich von … auf …, wie viel K ändert sich die Temperatur ohne Lufthülle?“ Die Zahl (etwa 10 K je 0,1) liefert nur der Regler der Seite; wer das Verhältnis nicht kennt, kann sie nicht erraten (Toleranz 1,5 K). Die Aufgaben der Seite gehen von „Pfeile lesen“ über „Flächen vergleichen“ zu „Temperatur ablesen“. |
| „3 K“ in der Frage der Nachbaraufgabe. | Die Frage nennt keine Zahl mehr („einen besten Wert und eine Spanne“); die Optionen auch nicht. |
| Wortwahl-Signale („genau“, „immer“). | Alle Optionen der beiden Spanne-Aufgaben haben „wohl“, „wahrscheinlich“ oder „ungefähr“; die falschen sind echte Fehlvorstellungen (kippt sofort, Untergrenze sicher, Einheit Jahre). |
| Text „Jeder Strich zehnmal“ gegen Skala 10, 10³, 10⁵. | Der Text sagt, dass an der oberen Skala nur jeder zweite Strich beschriftet ist. |
| Rückmeldung nach „beide gleich“ passte nicht. | Der Lösungsschritt nennt auch den Fall „gleich“. |
| Kugel: die ersten 6 s zeigten nichts Neues. | Die zweite Stellung erscheint nach 2 s, die dritte nach 6 s. |
| „Lufthülle“ vor der Erklärung. | „(die Luft um die Erde)“. |

Bleibt, mit Begründung:

- **Ketten ordnen** (Ausgleich nach Albedo, CO₂-Folgen, Dauerfrostboden) und **Treibhausgas gegen Ozonloch**, **Eiswürfel strahlt**, **Auswahl zu Kippelementen**: Diese Bausteine sind Erklär-Bausteine („erklären können“). Die Aufgaben prüfen, ob man die Begründung in der richtigen Reihenfolge bilden kann. Das ist mit Sprachlogik und Nachrichtenwissen teilweise lösbar; die falschen Optionen sind aber die echten Verwechslungen (Ozonloch, „Kälte strahlt“, „Kugel folgt dem Regler“). Eine Aufgabe ohne jede Alltagslogik wäre für „erklären“ keine Erklär-Aufgabe.
- **Zuordnung Kippelement–Rückkopplung:** Zwei der vier Paare (Amazonas, Atlantik) sind an Stichwörtern erkennbar; Grönland und Westantarktis sind nur über die Seite zu trennen.
- **Aufgaben mit „Lösung“ nach der ersten falschen Antwort, kurze Rückmeldungen bei Mehrfachwahl:** Laufzeit des Explainers.
- **Dauer der Kugel in der Übung** (etwa 16 s mit zwei Stellungswechseln und dem Rollen): Sie wird einmal nach einer richtigen Antwort abgespielt und bleibt dann stehen.

Echtzeit (laut Prüfer gemessen): Strahlungsbilanz in Einstieg und Übung 12,0 s (6 Runden zu 2 s), Thermometer läuft gleichmäßig und bleibt am Ende stehen; Strahler 4 s; Kugel im Einstieg etwa 4 s.

# Runde 2

Auftrag: schwerere Übungen, Komponenten mit Geschichte einführen, gleich nutzen, nichts Ungenutztes. Prüfer: frische
Sub-Agenten ohne Kontext. Der Laie bekam nur Adresse, Klassenstufe und die Brief-Vorlage (`lernapps-learner-check`,
`page.md`), dazu die Regel: erst die Übungen lösen (5 Nummern je Übung), dann die Seite lesen, kein Quelltext. Die
Fachprüfung bekam die Vorlage `subject.md`.

## Naiver Löser (vor dem Laientest)

Jeder Generator hat mehrere naive Strategien (Alltagsregel, feste Antwort jeder Option, größte und erste Zahl des
Textes); jede liegt auf mindestens 70 % der Nummern 1 bis 67 falsch (`test/naivPruefung.ts`, `test/naiv.test.ts`).
Folge: Auswahl mit zwei oder drei Antworten geht nicht (eine feste Antwort trifft mindestens ein Drittel). Darum:
Bilanz lesen und Albedo-Vorhersage sind Zahlen, Kelvin und Flächen sind Ordnen von drei, die Kugel hat eine Antwort je
Stellung (acht Folgen), der Sensor fünf gleich verteilte Antworten.

## Kapitel 1, Musterseite `spektrum/sensoren`

Ohne die Seite gelöst (von 5): `sensor-waehlen` 1 (geraten), `sensor-forscherin` 3 (UV „neben dem Licht“ und Röntgen
„ganz oben“ aus dem Alltag), `herdplatte-handykamera` ja (Alltag), Mehrfachwahl nein, Fenster nein.

| Fund | Maßnahme |
|---|---|
| Laie: `sensor-forscherin` mit UV und Röntgen aus dem Alltag lösbar. Fach: Röntgenfilm wird auch von Licht und UV geschwärzt. | Röntgenfilm raus aus der Umkehraufgabe; Handykamera und Wärmebildkamera doppelt so oft wie die UV-Testkarte. Tabelle: „Röntgenfilm (in lichtdichter Hülle)“. |
| Fach: Wärmestrahlung „nur im äußeren Teil“ widerspricht der eigenen Definition. | Info neu: Die Wärmebildkamera erfasst das Wärme-Infrarot, in dem Körper bei Alltagstemperatur strahlen. |
| Fach: Eine eben ausgeschaltete Platte glüht vielleicht noch. Laie: ohne Seite lösbar. | Platte „seit einer Viertelstunde aus, noch warm“; neue Optionen mit echten Verwechslungen („Infrarot wie die Fernbedienung, nur zu schwach“, „Kamera zeigt Infrarot nur im Dunkeln“). |
| Laie und Fach: Fenster-Aufgabe steht wörtlich im Text. | Neue Aufgabe „Fehler finden“: Im Winter leuchten die Fenster im Wärmebild heller; Lisa meint, die Kamera sehe die Stube. |
| Laie: Hinweis „Zeilen zählen“ nur im Text; bei 1280 px fehlt die Leiste in der Übung, die Rückmeldung sagt „oben“. | Hinweis steht in beiden Fragen; Rückmeldung verweist auf „die Leiste im Abschnitt Ausprobieren“. |
| Laie: Gamma, Radio und das Fenster des Auges ohne Quelle; Nachtsicht-Lampe unbekannt; warum strahlt ein kalter Eiswürfel? | Sonnenlicht und UKW-Radiosender auf der Leiste und im Text; Gamma im Text („keiner der vier Sensoren“); Nachtsicht-Lampe erklärt; „Kalt heißt nur kälter als wir, auch Eis hat eine Temperatur.“ |
| Laie: Vorhersage ohne Ort. | „Überlege zuerst …, dann schalte sie ein.“ Die Vorhersage bleibt im Kopf: Die Seite hat kein Feld dafür. |
| Laie: Text und Merke wiederholen sich (Bereich, Bienen). | Merke gekürzt; die Bienen-Option der Mehrfachwahl ersetzt durch die Nachtsicht-Lampe. |
| Fach: Marke im Wärme-Infrarot bei 37 µm liegt außerhalb der Kamera (8–14 µm). | Die Marke liegt bei 10 µm. |

Bleibt, mit Begründung:

- **`sensor-waehlen` hat je Antwort nur eine Zeile** (fünf Aufgaben, die sich in der Reihenfolge der Optionen
  unterscheiden). Das ist der Kern der Seite (Bereich → Sensor); mehr Zeilen gibt die Leiste nicht her. Ohne die Seite
  1 von 5.
- **`unsichtbare-strahlung` (Mehrfachwahl)** ist eine Einstiegsfrage zum Wiedergeben, an Alltagssätzen teilweise
  lösbar; die falsche Option „Infrarot ist immer Wärmestrahlung“ fängt die Fehlvorstellung der Seite.
- **Rückmeldung nach „Richtig!“ bei nummerierten Aufgaben** und „Prüfe jede Antwort noch einmal“ bei Mehrfachwahl:
  Laufzeit des Explainers.
- **„Worum geht es?“** nennt die ganze App (Strahlungsbilanz, CO₂): Text der Startseite, gehört nicht zur Seite.
- Anteil über Wiederholen (Fachprüfung): vorher 1 von 5; nach der Überarbeitung Herdplatte, Fenster (Fehler finden)
  und beide Leisten-Aufgaben anwenden, die Mehrfachwahl wiederholt.

Messung 360 px: je Übung Nummern 1 bis 5, Seite mit eingeschalteter Handykamera bei 360 und 1280 px: kein
waagerechtes Scrollen (scrollWidth = Breite), nichts überlappt.

## Kapitel 2, erste Seite `klima/waermestrahlung`, und Fachprüfung aller Klima-Seiten

Der Laie las beim ersten Abruf versehentlich versteckte Inhalte des Abschnitts „Übung“ (Rückmeldungen, Daten); seine
Zahlen „ohne Seite“ für die Auswahlfragen zählen darum nur schwach. Ohne die Seite: Kelvin-Ordnen 0 von 5,
Leistung 0 von 5; „heiss-und-kalt“ und „koerper-wellenlaenge“ gelöst (Alltag: Glut erst rot, dann weiß; Liste schon
nach K geordnet).

| Fund | Maßnahme |
|---|---|
| Laie: Nach einer falschen Antwort waren Eingabe und Auswahl gesperrt (alle Übungskomponenten), neu versuchen ging nicht. | Gesperrt wird nur nach einer richtigen Antwort, in `SpektrumAufgabe`, `BilanzAufgabe`, `WaermeAufgabe`, `KippAufgabe`. |
| Laie und Fach: „heiss-und-kalt“ und „koerper-wellenlaenge“ ohne Seite lösbar. | Neu: Sterne Beteigeuze (rötlich) und Rigel (bläulich) mit der Fehlvorstellung „Rot ist warm“; Körper nach der Wellenlänge der stärksten Strahlung (500 nm bis 10 µm, gemischte Einheiten) nach Temperatur ordnen. |
| Laie: Für die Faktoren 1,5 und 2,5 fehlte die Regel, die Seite nannte nur 16 und 81; „5“ falsch, Lösung zeigte „5-mal“. | Regel im Text („viermal mit sich selbst mal“), Frage „auf zwei Stellen nach dem Komma“, Lösung mit zwei Stellen; Rückmeldung nennt den Abschnitt „Strahlung und Temperatur“. |
| Laie: Marken bei 150 K und 250 K zwischen den Strichen. | Striche alle 50 K, längere alle 100 K. |
| Laie: „logarithmisch“ unerklärt; „der Wärmestrahler unten ist so eine Platte“, aber keine Platte zu sehen. | „wächst in Zehnerschritten“; „zeigt so eine Platte als zwei Skalen“. |
| Fach: Herdplatte „glüht dunkelrot“, der Knopf zeigt 570 K (glüht nicht). | „bei über 500 °C glüht die Platte dunkelrot“. |
| Fach: „Ordne nach der Wärmestrahlung“ nur bei gleicher Größe eindeutig. | „Alle drei sind gleich große, ideale Strahler.“ |
| Fach: „Nur die FCKW gehören zu beidem“ (Lachgas, Halone auch). | „Vor allem die FCKW …“. |
| Fach: Meereis ohne Schwelle gilt nur für das arktische Sommer-Meereis. | „arktische Sommer-Meereis“. |
| Fach: Spanne Grönland, Option „unter 0,8 K ungefähr ausgeschlossen“ vertretbar; Option „Jahre“ ein Strohmann. | Neue falsche Optionen: „unter 0,8 K sicher ausgeschlossen, über 3 K wohl sicher“ und „Spanne so groß, dass man sie nicht beachten muss“. |
| Fach: −19 °C und −18 °C uneinheitlich. | „etwa −18 °C (im Modell −19 °C)“. |
| Fach: „kette-co2“ steht im Text (Wiederholen). | Neu: Was geschieht nach einem Sprung von 280 auf 560 ppm mit dem Pfeil „ins All“? Er wird erst kleiner und wächst dann wieder auf den alten Wert (Gleichgewicht). |
| Fach: Zuordnung Kippelemente an Stichwörtern lösbar; bei 360 px schnitt die Auswahl lange rechte Seiten ab. | Rechte Seiten kurz (höchstens 34 Zeichen); die vollen Sätze stehen in der Erklärung. |

Bleibt, mit Begründung:

- **Laufzeit:** Ordnen, wenn die Startreihenfolge schon die richtige ist, meldet „Bringe zuerst die Einträge in die
  richtige Reihenfolge“ (Laie verwirrt). Die Mischung macht die Laufzeit des Explainers, nicht die App; gemeldet an den
  Orchestrator.
- **Ketten ordnen** (`ausgleich-schritte`, `kette-permafrost`) und **Zuordnung Kippelemente:** Erklär-Bausteine, mit
  Sprachlogik teilweise lösbar (wie Runde 1); Grönland und Westantarktis trennt nur die Seite.
- **`spanne-sensitivitaet`:** Die richtige Option ist die vorsichtige; die Aufgabe prüft das Lesen einer Spanne, das
  der Baustein verlangt.
- **`albedo-temperatur`:** Ablesen am Regler; der naive Löser „1 K je Hundertstel“ liegt auf allen Nummern um mehr als
  die Toleranz daneben.
- **Wärmestrahler-Aufgabe:** 45 ablesbare Paare, nicht 67 (Skala in 50-K-Schritten).
- **Kelvin-Vergleich:** braucht nur die Umrechnung in K; dass mehr Temperatur mehr Strahlung heißt, ist Alltag. Der
  Baustein verlangt genau den Vergleich mit K.

Anteil über Wiederholen (Fachprüfung, vor der Überarbeitung): waermestrahlung 40 %, strahlungshaushalt 83 %,
treibhauseffekt 40 %, kippelemente 40 %. Danach: waermestrahlung 4 von 5 (Sterne, Ordnen nach Wellenlänge, Kelvin,
Leistung), treibhauseffekt 3 von 5 (Pfeil „ins All“, Spanne, CO₂).

## Ganze App (fremder Laientest, alle zehn Seiten in der Reihenfolge)

Ohne die Seiten lösbar waren nur Wiederholungsfragen, einzelne Aussagen in Mehrfachwahlen und die Spannen-Fragen; alle
Aufgaben mit Nummer brauchten die Seite. Die Schwierigkeit steigt innerhalb der Seiten.

| Fund | Maßnahme |
|---|---|
| Sterne Beteigeuze/Rigel: „Blau hat kürzere Wellen als Rot“ stand nirgends. | Satz auf `waermestrahlung`: „Im Licht hat Rot die längsten Wellen, Blau kürzere.“ |
| `waermestrahlung` nannte „die erste Seite“ (das ist die Wiederholung). | „von der Seite „Was nur Sensoren sehen““. |
| `albedo-temperatur`: Temperaturen bis −58 °C, das Thermometer reichte nur bis −30 °C. | Thermometer der Strahlungsbilanz von −60 °C bis 40 °C. |
| `kippelemente` knüpfte als einzige Seite nicht an die vorige an. | Einstieg nennt das schmelzende Eis und die Albedo vom Strahlungshaushalt. |
| Zuordnung Kippelemente: nur Grönland stand auf der Seite. | Zweite Tabelle mit den Rückkopplungen von Westantarktis, Amazonas und Atlantikströmung (die Zuordnung prüft jetzt das Lesen der Seite). |
| Murmel und Kugel; „das Grönland-Eisschild“ und „der Eisschild“. | Überall „Kugel“ und „der Eisschild“. |
| Herdplatte: „weiter außen“, die Leiste sagt „weiter unten“. | „auf der Leiste weiter unten“. |

Bleibt, mit Begründung:

- **Recap-Seiten „Das brauchst du hier“** zeigen die Bausteine anderer Apps als Link und haben keinen eigenen Text;
  gleicher Titel in beiden Kapiteln. So legt die Laufzeit Recap-Seiten an (Runde 1); kein Inhalt dieser Runde.
- **Personen** (Ben, Nele, Lisa, Lena, Marie, Mia) erscheinen nur in einzelnen Aufgaben als Lernende im Alltag, ohne
  durchgehende Geschichte (Entscheidung Runde 1: keine Geschichte); die Geschichten der Runde 2 sind die Einführungen der
  Komponenten.
- **Strahlungsbilanz und Strahlungshaushalt:** „Strahlungsbilanz“ ist der Name der Zeichnung (Konto aus Ein- und
  Ausgaben), „Strahlungshaushalt“ der Baustein der Karte.
- **9,35 µm und 9,4 µm** für den Menschen: berechneter Wert am Strahler, gerundeter Wert auf der Leiste.
- **Kipplandschaft:** Nahe an 8 und 2 rollt die Kugel erst nach einigen Sekunden los (das Modell wird an der Schwelle
  langsam); die Aufgaben nutzen nur Stellungen, bei denen das Kippen eindeutig ist (Test gegen die Rechnung der
  Landschaft).
- **Laufzeit:** „Lies dazu noch einmal auf dieser Seite nach“ bei Ordnen und Zuordnen, „(erlaubte Abweichung: 0,01)“
  in der Lösung, Abschnittsweise Anzeige bei 1280 px.
- **Mobilfunk `energie-ablesen`** nutzt dieselbe Skala wie `skala-faktor` (Runde 1, Begründung oben).
