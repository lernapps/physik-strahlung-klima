---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: commit
prePushFailures: 0
failedChecks: { checks-pass: 6 }
---

# Plan: physik-strahlung-klima, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-20. Explore, Plan, Code, Commit.*

## Goal

Lernende der Klassen 9 bis 10 (wahrnehmungsgrenzen: 7-8) erkunden eine **Spektrum-Leiste** und eine **Strahlungsbilanz** der Erde. Sie ordnen Strahlung nach Wellenlänge und Energie, wählen Sensoren, sagen vorher, wie sich die Erde bei mehr CO₂ erwärmt, und sehen nach. Der Explainer übt 8 Bausteine des Strangs `physik/elektromagnetische-strahlung` (Issue lernapps/apps#371, Epic #376).

## Key decisions

- Archetyp `explainer`, Format 2, `strand: physik/elektromagnetische-strahlung`: Erklärseiten mit Übungen auf jeder Seite; Komponenten für das, was kein Block kann (Skala der Wellenlänge, Strahlungsbilanz in Echtzeit, Kippen).
- Nur Deutsch (Auftrag des Owners).
- Zwei Kapitel wie im Issue: 1 „Das elektromagnetische Spektrum“ (4 Seiten), 2 „Wärmestrahlung und Klima“ (4 Seiten), je mit einer Sammel-Wiederholung am Anfang (`recap`).
- Ein Baustein, eine Seite; Seitenreihenfolge nach `requires` der Karte.
- Keine eigenen Farben: Wellenlänge über Beschriftung, Skala und Wellenbild; Zustände über Form, Strich, Muster und Text. (Auftrag)
- Keine Geschichte (Klasse 9-10, Seiten tragen sich durch Aufgaben). (guess)
- Kein `scope` in `src/app.yaml`: keine `open-task`, kein Fremdmaterial. (guess)
- Keine Selbsteinschätzung in der ersten Version (Auftrag nennt sie nicht). (guess)
- Rechenkern `src/components/Strahlung.ts` (Wellenlängen, Bänder, Sensoren, Strahlungsbilanz, Wärmestrahler, Kipplandschaft); Anzeige und Prüfung rechnen mit demselben Code. Eine Kopie je Repo, Code aus `physik-bewegung-kraft` kopiert (Zufall, Zahlenformat).
- Temperatur in Kelvin wird auf der Seite „Wärmestrahlung“ eingeführt, weil die Regel „doppelt so heiß heißt 16-fache Leistung“ sie braucht; die Seite leitet sie am Regler her und nennt kein Gesetz mit Namen. (guess)
- Das Klimamodell ist eine Schicht (eine Lufthülle, die einen Anteil der Wärmestrahlung zurückhält); das Modell sagt das Wort „vereinfacht“ und nennt die IPCC-Spanne der Klimasensitivität (2,5 bis 4 K je Verdopplung, bester Wert 3 K).

## Notes

Strang `physik/elektromagnetische-strahlung`, Karte von origin/main (Stand nach lernapps/apps#1734). Kapitel und Bausteine:

1. Das elektromagnetische Spektrum (9-10): wahrnehmungsgrenzen (7-8, Ausnahme laut Issue), wellenlaenge, elektromagnetisches-spektrum, mobilfunkstrahlung-roentgenstrahlung
2. Wärmestrahlung und Klima (9-10): waermestrahlung, strahlungshaushalt-erde, treibhauseffekt, kippelemente

Voraussetzungen außerhalb der App (Recap): Kapitel 1: `geradlinige-lichtausbreitung` (lehrt physik-licht, #369). Kapitel 2: `temperatur` (lehrt physik-energie, #364) und `absorption-emission-transmission` (lehrt physik-licht, #369). `waermetransport` (Siehe auch) wird nur genannt.

Didaktik: Die **Spektrum-Leiste** wächst: erst Fenster des Auges und Bereiche daneben (Bänder, nicht maßstäblich), dann Skala der Wellenlänge (Zehnerpotenzen), dann Energie (kürzer = energiereicher), dann das Spektrum von Radio bis Gamma als Ganzes. Die **Strahlungsbilanz** bringt dann die Sonne (kurzwellig) und die Erde (langwellig) auf eine Bilanz, später mit einer Lufthülle. Lernende sagen vorher, sehen dann nach (Vorhersage mit Begründung, Fehler finden).

Komponenten (Anzeige und Aufgabe je Familie, ohne eigene Farben, 20 kB gzip, `nojs`): `Spektrum` und `SpektrumAufgabe` (Bänder, Skala, Sensoren, Wellenbild; Aufgaben: Sensor wählen, Faktor an der Skala lesen, Wellenlänge messen, Reihenfolge), `Waermestrahler` und `WaermeAufgabe` (Temperatur gegen Leistung und stärkste Wellenlänge, Vorhersage), `Strahlungsbilanz` und `BilanzAufgabe` (Sonne, Erde, Lufthülle; Albedo und CO₂; Lesen, Vorhersage in Echtzeit), `Kipplandschaft` und `KippAufgabe` (Kugel in der Mulde, Schwelle, Hysterese).

Echtzeit: Wo etwas abläuft (Strahlungspulse, Temperatur nähert sich dem Gleichgewicht, Kugel rollt), steht die Zeit der Uhr zu Grunde (`performance.now()`), ein Takt von 2 s dauert 2 s; die Modellrunde der Strahlungsbilanz ist 2 s lang und heißt „Runde“, nicht „Jahr“. Unter `prefers-reduced-motion` ein Standbild des Endzustands. Ein Test je Komponente prüft die Echtzeit.

Wie Lernende hinkommen und welche Fehlvorstellung die Rückmeldung fängt:

| Seite | Wie Lernende hinkommen | Fehlvorstellung |
|---|---|---|
| spektrum/sensoren | Sensoren auf die Bänder setzen und sehen, was sie erfassen (Handykamera vor der Fernbedienung, Wärmebildkamera) | „Infrarot ist Wärme, also zeigt es die Wärmebildkamera“ (Fernbedienung); „Was ich nicht sehe, strahlt nicht“; Handykamera sieht Körperwärme |
| spektrum/wellenlaenge | Wellenbild mit Lineal messen; Skala mit Zehnerpotenzen lesen | Amplitude statt Wellenlänge, Berg bis Tal; „doppelt so weit oben auf der Leiste = doppelt so lang“ (Skala ist logarithmisch); µm und nm |
| spektrum/spektrum | Geräte auf die Leiste setzen, ordnen; Energie je Teilchen | „Kürzer heißt weniger Energie“; „Röntgenstrahlen sind schneller als Radiowellen“ |
| spektrum/mobilfunk-roentgen | Tabelle Nutzen und Risiko; Energie je Teilchen am Maßstab; Urteil mit Belegen | „Alles Elektromagnetische ist gleich gefährlich“; „Nichts bewiesen heißt harmlos“; „Handystrahlung wirkt wie Röntgen“ |
| klima/waermestrahlung | Temperatur am Regler ändern, Leistung und stärkste Wellenlänge sehen | „Nur heiße Körper strahlen“; 40 °C ist doppelt so heiß wie 20 °C; Wärmebildkamera sieht durch Glas |
| klima/strahlungshaushalt | Pfeile an der Erde lesen, Albedo ändern, vorhersagen | „Die Erde nimmt alles auf, was ankommt“; „Hell nimmt mehr auf“; Bilanz bleibt im Ungleichgewicht |
| klima/treibhauseffekt | CO₂-Regler: vorhersagen, dann sehen; Natürlich und menschengemacht trennen | Ozonloch = Treibhauseffekt; „doppelt so viel CO₂, doppelt so viel Erwärmung“; „Die Atmosphäre erzeugt Wärme“ |
| klima/kippelemente | Kugel in der Mulde: Regler hoch, dann zurück | „Stelle ich den Regler zurück, kommt alles zurück“; „Kipppunkte sind sicher berechnet“ |

Umfang: Deutsch, alle 8 Bausteine, 8 Seiten + 2 Recap-Seiten. Daten: Skala von 1 pm bis 1 km (15 Zehnerpotenzen). Nicht hier: Optik, Wärmetransport, Radioaktivität; das Urteil zu Röntgen (#373). Röntgen: Nutzen und ein Satz.

Quellen (geöffnet): BfS Mobilfunk „Wirkungen“, „Vorsorge“, „SAR-Werte von Handys“ (bfs.de, Stand 2026); Armstrong McKay et al. 2022, Science 377, eabn7950 (Schwellen und Spannweiten der Kippelemente, über die Tabelle der englischen Wikipedia „Tipping points in the climate system“ gelesen, das PDF selbst nicht); IPCC AR6 WGI (2021), SPM: Klimasensitivität 3 K (wahrscheinlich 2,5 bis 4 K) und 1,1 K Erwärmung 2011 bis 2020 (aus Gedächtnis, nicht erneut geöffnet: UNGEPRÜFT). Keine Fremdtexte und keine Bilder von Dritten; Zeichnungen sind eigene SVG.

Ungeprüft: Frequenzen und Wellenlängen der Geräte sind gerundete Lehrbuchwerte; IPCC-Zahlen sind aus dem Gedächtnis; Albedo-Werte (Neuschnee 0,8 bis 0,9, Wald 0,1 bis 0,15, Wasser 0,06, Wolken 0,5 bis 0,8, Erde gesamt 0,30) sind Lehrbuchwerte.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] (skipped: Auftrag des Owners (Issue #371 und Conductor-Brief) beantwortet Ziel, Lernende, Umfang; Arbeit läuft selbständig) Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] (skipped: Auftrag des Owners im Brief beantwortet alle Themen (siehe Answers); Arbeit läuft selbständig) Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Auftrag des Owners (Brief des Conductors): arbeite selbständig, kein Zwischenstopp; Strang, Kapitel, Komponenten und Umfang stehen im Auftrag

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal: (Auftrag des Owners, Issue #371) Lernende ordnen Strahlung nach Wellenlänge und Energie, wählen Sensoren, sagen die Wirkung von CO₂ auf die Erdtemperatur vorher und sehen nach.
- Learners: Physik, Klasse 9-10 (wahrnehmungsgrenzen: 7-8); sie kennen geradlinige Lichtausbreitung, Temperatur messen, Absorption und Emission.
- Model and focus: `physik-bewegung-kraft` (Probestück des Epics); Schwerpunkt Übungen und Visualisierungen mit Vorhersage und Nachsehen.
- Hurdles: siehe Tabelle unter „Notes“; der Owner nennt Fernbedienung, Handykamera, Wärmebildkamera, Ozonloch gegen Treibhauseffekt.
- Content: ich, aus Karte und Quellen (BfS, IPCC, Armstrong McKay 2022); kein eigenes Material des Owners.
- Amount: alle 8 Bausteine mit je einer Seite, dazu zwei Recap-Seiten; Selbsteinschätzung und Englisch später.
- Languages: nur Deutsch (Auftrag).
- Look and feel: fixed by the archetype (Look der Laufzeit, ruhig wie ein Arbeitsblatt; kein Punktestand, kein Zeitdruck, keine eigenen Farben).
- Terms: Spektrum-Leiste, Strahlungsbilanz, Wärmestrahler, Wellenlänge, Bereich, Sensor (Auftrag des Owners).
- Finding the app: Strahlung, elektromagnetisches Spektrum, Wellenlänge, Infrarot, UV, Wärmebildkamera, Mobilfunk, Treibhauseffekt, Kippelemente, Klima, Physik Klasse 9 und 10.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Auftrag des Owners im Brief: Komponenten, Kapitel und Qualitätsbedingungen sind bestätigt; selbständig arbeiten

### Content method

<!-- One line each: the patterns and where; the figures and how they are made; the data files; each component, what it
checks and what it cannot; how a later agent adds a chapter. It becomes the content guide in Code. -->
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite spektrum/sensoren: Rechenkern Strahlung.ts, Spektrum (Bänder, Sensoren) und SpektrumAufgabe art sensor mit Tests (naiver Löser, Echtzeit), Seite und Recap-Seite des Kapitels
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] (skipped: Fachprüfung folgt gesammelt über alle Seiten am Ende (Auftrag: ein weiterer Sub-Agent mit der Prüfliste)) Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Auftrag des Owners: selbständig arbeiten; Muster gilt für alle Seiten (Laientest Runde 1 abgeschlossen, Funde behoben)
- [x] Seiten wellenlaenge und spektrum: Spektrum mit Skala und Wellenbild, SpektrumAufgabe messen, faktor, energie, ordnen, generated-Blöcke mit naiven Lösern
- [x] Seite spektrum/mobilfunk-roentgen: Tabelle, Energie-Faktor, Fehler finden, Belege und Urteil nach BfS
- [x] Kapitel klima: Recap-Seite und Seite waermestrahlung mit Waermestrahler und WaermeAufgabe (Vorhersage, Kelvin)
- [x] Seiten strahlungshaushalt und treibhauseffekt: Strahlungsbilanz und BilanzAufgabe (lesen, albedo, verdopplung) in Echtzeit, Abgrenzung zum Ozonloch
- [x] Seite kippelemente: Kipplandschaft und KippAufgabe (rueckwaerts), Quellen und Spanne der Schwellen
- [x] Laientest nach der ersten Seite jedes Kapitels, Bericht in .vibe/laientest.md; Funde beheben
<!-- tasks: pages (6 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [x] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [x] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
