---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: {}
---

# Increment: runde-2

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-21. Explore, Plan, Code, Commit.*

## Goal

Runde 2 (Epic lernapps/apps#376): Jede Übung braucht die Seite, jede interaktive Komponente wird mit einer kleinen
Geschichte eingeführt und überall gleich bedient, nichts Ungenutztes bleibt stehen. Seiten-IDs, URLs und Tutorregeln
bleiben gleich.

## Key decisions

- Kein neuer Baustein, keine neue Seite: Runde 2 ändert Übungen, Einführungen und Komponenten (Auftrag des Orchestrators).
- Naiver Löser je Generator als Export `naiv(task)` in jedem Logikmodul; für `generated`-Blöcke bleibt
  `test/naiv/<kapitel>.ts`. Zusätzlich prüft ein Test je Generator mehrere naive Strategien (konstante Antwort,
  größte Zahl, Alltagsregel): Keine darf über 30 % richtig liegen, außer bei zwei Antworten (dort Zufall 50 %). (guess)
- Sensor-Aufgaben: Leiste ohne Namen der Bereiche (`ohneBereich`), Strahlung ohne Namen der Quelle; sonst löst man aus dem Alltag oder am Wort. (guess)
- Bilanz lesen, Albedo-Vorhersage: Zahl statt Auswahl; Kelvin und Flächen: Ordnen von drei; Kugel: Zustand je Stellung. Grund: Bei drei Antworten trifft eine feste Antwort mindestens ein Drittel. (guess)
- Wärmestrahler-Aufgabe: 45 ablesbare Paare (Vielfache von 50 K), nicht 67: Die Skala gibt nicht mehr her.
- Kein `scope` in `src/app.yaml`, wie in Runde 1: keine `open-task`, kein Fremdmaterial.
- Die Laufzeit speichert keine Antworten von Übungen (nur Tutor-Wahl, Videos, Selbsteinschätzung); ein alter Stand kann eine Übung mit neuer Antwortform darum nicht brechen. Geprüft wird es trotzdem im Browser.

## Notes

Keine neuen Bausteine. Kapitel und Seiten wie in Runde 1 (`spektrum`: sensoren, wellenlaenge, spektrum,
mobilfunk-roentgen; `klima`: waermestrahlung, strahlungshaushalt, treibhauseffekt, kippelemente).

### Naiver Löser: Messung vor der Überarbeitung (67 Seeds, Anteil richtig)

| Übung | Strategien ohne die Seite | Befund |
|---|---|---|
| `sensor-waehlen`, `sensor-forscherin` (SpektrumAufgabe sensor) | „Infrarot ist Wärme“ 25 %, immer „Handykamera“ 37 %, immer „keiner“ 37 % | zu leicht: nur 3 der 5 Antworten kommen vor, UV-Karte und Röntgenfilm sind nie richtig |
| `wellenlaenge-messen` (messen) | Nachbarpunkt 0 %, Startwert 9 % | gut; nur 23 verschiedene Aufgaben |
| `skala-faktor`, `energie-ablesen` | Striche zählen 0 % | gut |
| `quellen-ordnen` (ordnen) | Gefühl „wie stark“ 0 % | gut |
| `bilanz-lesen` (BilanzAufgabe lesen) | immer „sinkt“ 51 % | zu leicht: Antworten ungleich verteilt, nur 12 Fälle |
| `albedo-vorhersage` (albedo) | „hell ist kalt“ gibt die Richtung; danach zwei passende Optionen | zu leicht: Richtung aus dem Alltag, 50 % Raten |
| `co2-vorhersage` (verdopplung) | „+3 K“ 25 % | gut; nur 8 Fälle |
| `kugel-rueckwaerts` (KippAufgabe) | immer „rechts“ 51 %, größte Stellung 51 % | zu leicht: zwei Antworten |
| `leistung-vorhersage` (WaermeAufgabe) | proportional 0 % | gut; nur 8 Fälle |
| `einheit-umrechnen` (generated) | „mal 1000“ 100 % | zu leicht (Laientest Runde 1: 5 von 5) |
| `energie-faktor` (generated) | „größere durch kleinere Zahl“ 100 % | zu leicht: B ist immer die kürzere |
| `sar-prozent` (generated) | „mal 100“ 0 % | gut; nur 15 Werte |
| `kelvin-vergleich` (generated) | immer „Körper A“ 43 % | zu leicht: Antworten ungleich verteilt |
| `flaechen-vergleich` (generated) | „mehr Einstrahlung gewinnt“ 100 % | zu leicht |
| `schmelzen-aufnahme` (generated) | Albedos teilen 0 % | gut; nur 8 Fälle |
| `albedo-temperatur` (generated) | „1 K je Hundertstel“ 75 % | zu leicht |

Statische Übungen prüft der fremde Laientest (Runde 1: Ketten, Spannen, Ozonloch bleiben mit Begründung).

### Vorgehen je Fund

- Sensor: Pool mit allen fünf Antworten gleich oft (je höchstens 25 %), neue Quellen ohne Hinweis im Namen
  (Geldschein-Prüflampe → UV-Testkarte, Gepäckkontrolle → Röntgenfilm). Sie kommen auf die Leiste der Seite.
- Bilanz lesen: Fälle aus Zahlen erzeugt, „steigt“, „sinkt“, „gleich“ je ein Drittel, mindestens 67 Fälle.
- Albedo-Vorhersage: Zahl statt Auswahl: „Wie viel W/m² gibt die Erde im neuen Gleichgewicht ab?“ (Regel der Seite:
  im Gleichgewicht gibt die Erde ab, was sie aufnimmt, Sonne mal (1 − Albedo)). Danach läuft die Bilanz in Echtzeit.
- Kugel: Antwort für jede der drei Stellungen (Zustand A oder B), Verläufe aus Zahlen erzeugt, je Verlauf mindestens
  eine Stellung im Bereich zwischen den Kipp-Stellen. Raten trifft 1 von 8.
- Einheiten: Paare von pm bis m in beiden Richtungen, ein und zwei Schritte.
- Energie-Faktor: B mal kürzer, mal länger (Antwort auch unter 1).
- Kelvin: drei Antworten gleich oft, mehr Paare. Flächen: Fälle, in denen die stärker beschienene Fläche weniger
  aufnimmt, genauso oft wie umgekehrt. Albedo-Temperatur: Änderungen an Stellen, wo „1 K je Hundertstel“ um mehr als
  die Toleranz danebenliegt. Wo der Generator mehr hergibt: Pool ab 67 Aufgaben (Messen, SAR, Strahler, CO₂ soweit
  die Skala es hergibt).

### Komponenten: Einführung, gleiche Bedienung, nichts Ungenutztes

- Geschichte beim ersten Einsatz: `Spektrum` (Bänder auf `sensoren`, Skala und Wellenbild auf `wellenlaenge`),
  `Waermestrahler` (`waermestrahlung`), `Strahlungsbilanz` (`strahlungshaushalt`), `Kipplandschaft`
  (`kippelemente`). Danach erst: was man sieht, was man bedient.
- Liste je Komponente im Inhaltsleitfaden: Name, Bedienung, Begriffe, Beschriftung, Seite der Einführung.
- Prüfen je Seite: jede Quelle, jeder Sensor, jeder Regler, jede Legende kommt auf der Seite vor; sonst raus.

### Umfang

Drin: alle 10 Seiten (Übungen, Einstiege, Komponenten). Nicht drin: neue Bausteine, Englisch, Selbsteinschätzung.
Quellen: keine neuen Fakten außer zwei Quellen für den Sensor (UV-Prüflampe für Geldscheine, Röntgen bei der
Gepäckkontrolle: Lehrbuchwissen, Wellenlängen gerundet).

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Ja, weiter zum Plan. Zusatztest (keine konstante Antwort, nicht die größte Zahl über 30 %): ja; Aufgaben mit 2 Antworten möglichst vermeiden, sonst Begründung im Bericht. albedo-vorhersage als Zahl nur, wenn die Seite die Rechnung vorher zeigt. UV-Prüflampe und Gepäck-Röntgen: Fachprüfung bestätigt mit Quelle, sonst nur Band (Orchestrator)

### Answers

- Auftrag (Orchestrator für den Owner, Runde 2): schwerere Übungen, Komponenten mit Geschichte einführen, gleich
  nutzen, nichts Ungenutztes, fremder Laientest und Fachprüfung. Autonom arbeiten; Checkpoints an den Orchestrator.
- Lernende, Look, Sprache, Begriffe: unverändert aus Runde 1.

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Plan: Ja, bau so. Slice 0, dann Musterseite sensoren; nach dem fremden Laientest Checkpoint Musterseite mit Screenshots (360 px, Desktop) und Bericht. Albedo-Übung mit anderer Albedo und Einstrahlung als das Beispiel. Konto-Bild beim Treibhauseffekt weiter nutzen (Orchestrator)

### Content method

- Muster des Leitfadens bleiben (Sensor wählen, Messen, Faktor, Ordnen, Bilanz lesen, Vorhersage, Kugel). Geändert
  wird nur, was der naive Löser als zu leicht zeigt; jede Falle lehrt die Seite vorher (Nachtrag Orchestrator).
- Einführung mit Geschichte beim ersten Einsatz, im Abschnitt `einstieg` vor dem Bedienen: `Spektrum` Bänder
  (`sensoren`: Abend im Wohnzimmer, die Fernbedienung geht nicht, das Handy zeigt das Lämpchen), `Spektrum` Skala und
  Wellenbild (`wellenlaenge`: Wellen am Seil/Badesee, eine Leiste wie ein Lineal mit Zehnersprüngen), `Waermestrahler`
  (`waermestrahlung`: Herdplatte wird heiß, erst warm, dann rot), `Strahlungsbilanz` (`strahlungshaushalt`: Konto mit
  Einnahmen und Ausgaben, Sonne zahlt ein, Erde gibt aus), `Kipplandschaft` (`kippelemente`: Kugel in einer
  Schüssel, die man schräg hält). Danach: was man sieht, was man bedient.
- Kugel-Aufgabe: neue Form der Antwort (Zustand nach jeder Stellung, drei Mal A oder B); Skizze in
  `.vibe/sketches/runde-2.md`. Die Seite zeigt den Weg vorher (Stellung für Stellung prüfen).
- Albedo-Vorhersage: Zahleneingabe wie bei `verdopplung`; die Seite zeigt die Rechnung vorher als Beispiel.
- Flächen vergleichen: drei Antworten statt zwei. Einheiten: Datei `src/data/einheitpaare.yaml`.
- Prüfen: je Generator mehrere naive Löser (`naive` im Logikmodul, `test/naiv/` für generated), jeder ≥70 % falsch,
  keine konstante Antwort über 30 %; 360 px mit 5 Seeds je geänderter Komponente; fremder Laientest nach der ersten
  überarbeiteten Seite jedes Kapitels; Fachprüfung (UV-Prüflampe, Gepäck-Röntgen mit Quelle, sonst nur Band).
- Voraussetzungen unverändert (Recap-Seiten aus Runde 1).

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch runde-2 laut Auftrag des Orchestrators, schon angelegt und mit dem Plan gepusht) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Gemeinsam: Test-Helfer für mehrere naive Strategien je Generator (je ≥70 % falsch, keine konstante Antwort über 30 %) für Komponenten und generated-Blöcke; alter Stand im localStorage bricht keine Seite. Kein Sub-Agent (gemeinsame Dateien).
- [x] Musterseite spektrum/sensoren: Geschichte für die Spektrum-Leiste (Bänder), Sensor-Pool mit fünf Antworten je ≤25 %, neue Quellen auf der Leiste, nichts Ungenutztes. Kein Sub-Agent.
- [x] spektrum/wellenlaenge: Geschichte für Skala und Wellenbild, einheit-umrechnen in beide Richtungen, messen mit ≥67 Aufgaben. Kein Sub-Agent.
- [x] spektrum/spektrum und mobilfunk-roentgen: energie-faktor mit B kürzer oder länger, sar-prozent mit ≥67 Werten, nichts Ungenutztes. Kein Sub-Agent.
- [x] klima/waermestrahlung: Geschichte für den Wärmestrahler, kelvin-vergleich ausgeglichen mit ≥67 Paaren, WaermeAufgabe mit mehr Fällen. Kein Sub-Agent.
- [x] klima/strahlungshaushalt: Geschichte für die Strahlungsbilanz, bilanz-lesen je ein Drittel, albedo-vorhersage als Zahl (Rechnung vorher auf der Seite), flaechen-vergleich mit drei Antworten, albedo-temperatur neu. Kein Sub-Agent.
- [x] klima/treibhauseffekt: co2-vorhersage mit allen Paaren der Skala, nichts Ungenutztes. Kein Sub-Agent.
- [x] klima/kippelemente: Geschichte für die Kipplandschaft, Kugel-Aufgabe mit Zustand nach jeder Stellung, erzeugte Verläufe. Kein Sub-Agent.
- [x] Recap-Seiten und alle Seiten: gleiche Bedienung und Begriffe je Komponente, Liste je Komponente im Inhaltsleitfaden. Kein Sub-Agent.
<!-- tasks: slices (9 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Musterseite: Ja, die anderen Seiten folgen diesem Muster. Röntgenfilm überall gleich benennen; Handykamera mit nahem Infrarot für die App festlegen; Fenster-Aufgabe in Ordnung (Orchestrator)
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Fremder Laientest der ganzen App (Brief whole-app.md), Funde einarbeiten
- [x] Laientest und Fachprüfung Kapitel 2 (erste Seite waermestrahlung, Fachprüfung aller Klima-Seiten) einarbeiten, Bericht in .vibe/laientest.md
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Die App hat keine Selbsteinschätzung (Entscheidung Runde 1)) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: Den Merge gibt der Owner frei; ich lege ihm PR #3 vor. Nicht mergen; beende deine Arbeit. (Orchestrator)
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [ ] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [ ] The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [ ] The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Code abgeschlossen, Commit bis zur Pull Request (#3, Checks grün). Checkpoints: Recherche, Plan, Musterseite bestätigt
(Orchestrator); Veröffentlichen gestellt, nicht gemergt (Auftrag).

### Creator turns after the plan

Orchestrator-Nachrichten nach dem Ja zum Plan: Nachträge zu gemeinsamen Regeln (Rückmeldung ohne Gegenantwort,
Abschnittstitel, Zahlenfelder, Zuordnung bei 360 px, Screenreader), Ja zur Musterseite mit drei Punkten
(Röntgenfilm, Handykamera, Fenster), zwei Hinweise nach Abbrüchen am Nutzungslimit.

### Where I had to guess

- Mehrere naive Löser je Generator mit fester Antwort jeder Option; Folge: keine Auswahl mit zwei oder drei Antworten.
- Sensor-Aufgaben auf einer Leiste ohne Bereichsnamen; Röntgenfilm nicht in der Umkehraufgabe.
- Wärmestrahler-Aufgabe mit 45 statt 67 Aufgaben (Ablesbarkeit der Skala).
- Ketten, Spannen und Zuordnung als Erklär-Aufgaben behalten, mit Begründung im Bericht.
- Recap-Seiten und Personen ohne durchgehende Geschichte unverändert gelassen.
