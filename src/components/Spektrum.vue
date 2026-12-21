<script setup lang="ts">
// Die Spektrum-Leiste. Drei Ansichten: „baender“ zeigt die Bereiche der Strahlung als Liste ohne Maßstab (Fenster des
// Auges und die Bereiche daneben), „skala“ die Skala der Wellenlänge von 1 pm bis 1 km mit Zehnerstrichen, „welle“ ein
// Wellenbild mit Lineal. Sie ist eine Anzeige: Lernende schalten Sensoren zu und stellen die Wellenlänge am Regler.
// Wellenlänge steht in Beschriftung und Wellenbild, nie in einer Farbe. Rechnung: Strahlung.ts.
import { computed, ref } from "vue";
import {
  BAENDER,
  GERAETE,
  LOG_MAX,
  LOG_MIN,
  SENSOREN,
  bandVon,
  entzerren,
  erfasst,
  lage,
  lageText,
  laenge,
} from "./Strahlung.ts";

const props = defineProps<{
  /** Was die Leiste zeigt, für Bildschirmleser. */
  name: string;
  art: "baender" | "skala" | "welle";
  /** Geräte, die als Marken auf der Leiste stehen (Ids aus Strahlung.ts). */
  geraete?: string[];
  /** Sensoren, die Lernende zuschalten (Ids). */
  sensoren?: string[];
  /** Sensoren, die von Anfang an eingeschaltet sind. */
  an?: string[];
  /** Regler für die Wellenlänge mit Wellenbild. */
  regler?: boolean;
  /** Pfeil „mehr Energie je Teilchen“ neben der Skala. */
  energie?: boolean;
  /** Eigene Marken, zum Beispiel in Aufgaben. */
  marken?: { name: string; lambda: number }[];
  /** Marken ohne Zahl: man liest sie an der Skala ab. */
  ohneWert?: boolean;
  /** Nur der Strich „1 m“ trägt eine Beschriftung (in Aufgaben, die die Skala lesen lassen). */
  wenigBeschriftung?: boolean;
  /** Bereiche ohne Namen (in Aufgaben, die die Lage auf der Leiste lesen lassen); das Fenster des Auges bleibt benannt. */
  ohneBereich?: boolean;
  /** Das Wellenbild mit Lineal der Ansicht „welle“: Wellenlänge und Lage des ersten Bergs in cm, Zahl der Wellen. */
  welle?: { laenge: number; start: number; zahl: number };
}>();

const alleMarken = computed(() => [
  ...(props.geraete ?? []).map((id) => GERAETE.find((g) => g.id === id)).filter((g) => g !== undefined),
  ...(props.marken ?? []),
]);
const sensorListe = computed(() =>
  (props.sensoren ?? []).map((id) => SENSOREN.find((s) => s.id === id)).filter((s) => s !== undefined),
);
const angeschaltet = ref<string[]>([...(props.an ?? [])]);
const aktiv = computed(() => sensorListe.value.filter((s) => angeschaltet.value.includes(s.id)));
function schalte(id: string, ein: boolean): void {
  angeschaltet.value = ein ? [...angeschaltet.value, id] : angeschaltet.value.filter((x) => x !== id);
}

// ---------------------------------------------------------------------------------------------------------------
// Ansicht ohne Maßstab

const zeilen = computed(() =>
  BAENDER.map((b) => ({
    band: b,
    marken: alleMarken.value.filter((m) => bandVon(m.lambda).id === b.id),
    sensoren: aktiv.value.filter((s) => s.baender.includes(b.id)),
  })),
);
const istErfasst = (lambda: number): boolean => aktiv.value.some((s) => erfasst(s, lambda));
const markeText = (lambda: number): string =>
  aktiv.value.length === 0 ? "" : istErfasst(lambda) ? " – erfasst" : " – nicht erfasst";

// ---------------------------------------------------------------------------------------------------------------
// Skala (viewBox 360 breit)

const B = 360;
const OBEN = 16;
const PRO = 25;
const H = OBEN * 2 + (LOG_MAX - LOG_MIN) * PRO;
const y = (lambda: number): number => OBEN + lage(lambda) * (LOG_MAX - LOG_MIN) * PRO;
const potenzen = Array.from({ length: LOG_MAX - LOG_MIN + 1 }, (_, i) => LOG_MIN + i);
const alleBeschriftet: Record<number, string> = {
  [-12]: "1 pm",
  [-9]: "1 nm",
  [-6]: "1 µm",
  [-3]: "1 mm",
  0: "1 m",
  3: "1 km",
};
const beschriftet = computed<Record<number, string>>(() => (props.wenigBeschriftung ? { 0: "1 m" } : alleBeschriftet));
const LANE = [166, 173, 180];
const sensorKlammern = computed(() =>
  aktiv.value.map((s, i) => ({ s, x: LANE[i % LANE.length] as number, y0: y(s.von), y1: y(s.bis) })),
);
// Beschriftungen: Marken zweizeilig (30), Sensoren einzeilig (16), zusammen entzerrt
const beschriftungen = computed(() => {
  const liste = [
    ...alleMarken.value.map((m) => ({
      art: "marke" as const,
      name: m.name,
      lambda: m.lambda,
      ziel: y(m.lambda),
      h: props.ohneWert ? 16 : 33,
    })),
    ...sensorKlammern.value.map((k) => ({
      art: "sensor" as const,
      name: k.s.name,
      lambda: 0,
      ziel: (k.y0 + k.y1) / 2,
      h: 16,
      x: k.x,
    })),
    ...(props.regler
      ? [{ art: "regler" as const, name: "dein Wert", lambda: reglerLambda.value, ziel: y(reglerLambda.value), h: 16 }]
      : []),
  ];
  const hoch = Math.max(16, ...liste.map((l) => l.h));
  const ys = entzerren(
    liste.map((l) => l.ziel),
    hoch,
    OBEN + 6,
    H - OBEN - 6,
  );
  return liste.map((l, i) => ({ ...l, y: ys[i] as number }));
});
const bandBeschriftung = computed(() => {
  const mitte = BAENDER.map((b) => (y(b.von) + y(b.bis)) / 2);
  const ys = entzerren(mitte, 15, OBEN + 6, H - OBEN - 6);
  return BAENDER.map((b, i) => ({ b, mitte: mitte[i] as number, y: ys[i] as number }));
});

// ---------------------------------------------------------------------------------------------------------------
// Regler mit Wellenbild

const logRegler = ref(-6.03);
const reglerLambda = computed(() => 10 ** logRegler.value);
const reglerBand = computed(() => bandVon(reglerLambda.value));
/** Die Periode des Wellenbilds in px: gestaucht, nur „kürzer = enger“ gilt. */
const periode = computed(() => 10 + ((logRegler.value - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 110);
function wellenPfad(p: number, x0: number, x1: number, mitteY: number, amp: number, phase = 0): string {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 2)
    pts.push(`${x === x0 ? "M" : "L"}${x},${(mitteY - amp * Math.sin((2 * Math.PI * (x - phase)) / p)).toFixed(1)}`);
  return pts.join(" ");
}

// ---------------------------------------------------------------------------------------------------------------
// Wellenbild mit Lineal (Aufgabe „Wellenlänge messen“)

const CM = 20;
const LX = 12;
const lineal = computed(() => {
  const w = props.welle ?? { laenge: 2, start: 0.5, zahl: 3 };
  const breite = (w.start + (w.zahl - 1) * w.laenge + w.laenge / 2) * CM;
  // der erste Berg steht bei `start` cm: die Sinuskurve hat ihren Gipfel eine Viertelperiode nach der Phase
  const phase = LX + w.start * CM - (w.laenge * CM) / 4;
  const berge = Array.from({ length: w.zahl }, (_, i) => LX + (w.start + i * w.laenge) * CM);
  const taeler = berge.map((x) => x + (w.laenge * CM) / 2);
  return { w, breite, phase, berge, taeler };
});
const teilstriche = Array.from({ length: 33 }, (_, i) => i * 0.5);

const beschreibung = computed(() => {
  if (props.art === "welle") return `${props.name}`;
  const teile = alleMarken.value.map(
    (m) =>
      `${m.name}${props.ohneWert ? "" : `, Wellenlänge ${laenge(m.lambda)}`}, ${
        props.ohneBereich ? lageText(bandVon(m.lambda).id) : `im Bereich ${bandVon(m.lambda).name}`
      }`,
  );
  return `${props.name}${teile.length > 0 ? ` Marken: ${teile.join("; ")}.` : ""}`;
});
</script>

<template>
  <figure class="spektrum">
    <p class="nur-text">{{ beschreibung }}</p>

    <div v-if="sensorListe.length > 0" class="schalter" role="group" aria-label="Sensoren zuschalten">
      <label v-for="s in sensorListe" :key="s.id" class="schalt">
        <input
          type="checkbox"
          :checked="angeschaltet.includes(s.id)"
          @change="schalte(s.id, ($event.target as HTMLInputElement).checked)"
        />
        <span>{{ s.name }}</span>
      </label>
    </div>

    <!-- ohne Maßstab: die Bereiche als Liste, kurze Wellen oben -->
    <div v-if="art === 'baender'" class="liste-rahmen" aria-hidden="false">
      <p class="rand">kürzere Wellen<template v-if="energie">, mehr Energie je Teilchen</template> ↑</p>
      <ol class="baender">
        <li v-for="z in zeilen" :key="z.band.id" :class="['band', z.band.id === 'sichtbar' ? 'fenster' : 'nur']">
          <span class="bname"
            >{{ ohneBereich && z.band.id !== "sichtbar" ? "Bereich ?" : z.band.name
            }}<span v-if="z.band.id === 'sichtbar'" class="tag"> (Fenster des Auges)</span></span
          >
          <span class="inhalt">
            <span v-for="m in z.marken" :key="m.name" class="marke">
              <span aria-hidden="true">{{ aktiv.length === 0 ? "◆" : istErfasst(m.lambda) ? "●" : "○" }}</span>
              {{ m.name }}{{ markeText(m.lambda) }}
            </span>
            <span v-for="s in z.sensoren" :key="s.id" class="sensor">Sensor: {{ s.name }}</span>
          </span>
        </li>
      </ol>
      <p class="rand">↓ längere Wellen<template v-if="energie">, weniger Energie je Teilchen</template></p>
    </div>

    <!-- mit Skala: Zehnerpotenzen der Wellenlänge -->
    <svg v-else-if="art === 'skala'" class="skala" :viewBox="`0 0 ${B} ${H}`" role="img" :aria-label="beschreibung">
      <line x1="50" :y1="OBEN" x2="50" :y2="H - OBEN" class="achse" />
      <g v-for="d in potenzen" :key="d">
        <line
          :x1="beschriftet[d] ? 40 : 44"
          :y1="OBEN + (d - LOG_MIN) * PRO"
          x2="50"
          :y2="OBEN + (d - LOG_MIN) * PRO"
          class="strich"
        />
        <text v-if="beschriftet[d]" x="37" :y="OBEN + (d - LOG_MIN) * PRO + 4" text-anchor="end" class="text">
          {{ beschriftet[d] }}
        </text>
      </g>
      <g v-for="b in BAENDER" :key="b.id">
        <rect
          x="54"
          :y="y(b.von)"
          width="8"
          :height="Math.max(2, y(b.bis) - y(b.von))"
          :class="['bandfl', b.id === 'sichtbar' ? 'fenster' : '']"
        />
      </g>
      <g v-for="e in bandBeschriftung" :key="e.b.id">
        <line v-if="Math.abs(e.y - e.mitte) > 4" x1="64" :y1="e.mitte" x2="68" :y2="e.y" class="leit" />
        <text x="70" :y="e.y + 4" class="text" :class="{ fett: e.b.id === 'sichtbar' }">{{ e.b.name }}</text>
      </g>
      <g v-for="k in sensorKlammern" :key="k.s.id">
        <path :d="`M${k.x - 3},${k.y0} H${k.x} V${Math.max(k.y0 + 2, k.y1)} H${k.x - 3}`" class="klammer" />
      </g>
      <g v-for="(l, i) in beschriftungen" :key="i">
        <template v-if="l.art === 'marke'">
          <circle cx="184" :cy="y(l.lambda)" r="3.5" class="punkt" />
          <polyline :points="`188,${y(l.lambda)} 192,${l.y} 197,${l.y}`" class="leit" />
          <text x="200" :y="l.y + (ohneWert ? 4 : -3)" class="text">{{ l.name }}</text>
          <text v-if="!ohneWert" x="200" :y="l.y + 14" class="text">{{ laenge(l.lambda) }}</text>
        </template>
        <template v-else-if="l.art === 'regler'">
          <circle cx="184" :cy="l.ziel" r="5" class="regler-punkt" />
          <polyline :points="`190,${l.ziel} 193,${l.y} 197,${l.y}`" class="leit" />
          <text x="200" :y="l.y + 4" class="text fett">○ dein Wert</text>
        </template>
        <template v-else>
          <polyline :points="`${(l as { x: number }).x},${l.ziel} 192,${l.y} 197,${l.y}`" class="leit gestrichelt" />
          <text x="200" :y="l.y + 4" class="text">{{ l.name }}</text>
        </template>
      </g>
      <g v-if="energie">
        <text x="68" y="12" class="text">mehr Energie ↑</text>
        <text x="68" :y="H - 3" class="text">weniger Energie ↓</text>
      </g>
    </svg>

    <!-- Wellenbild mit Lineal -->
    <svg v-else class="lineal" viewBox="0 0 340 130" role="img" :aria-label="beschreibung">
      <path :d="wellenPfad(lineal.w.laenge * CM, LX, LX + lineal.breite, 46, 28, lineal.phase)" class="welle" />
      <circle v-for="(x, i) in lineal.berge" :key="`b${i}`" :cx="x" cy="18" r="3.5" class="punkt" />
      <circle v-for="(x, i) in lineal.taeler" :key="`t${i}`" :cx="x" cy="74" r="3.5" class="punkt" />
      <line x1="12" y1="84" :x2="12 + 16 * CM" y2="84" class="achse" />
      <g v-for="t in teilstriche" :key="t">
        <line :x1="LX + t * CM" y1="84" :x2="LX + t * CM" :y2="t % 1 === 0 ? 100 : 94" class="strich" />
        <text v-if="t % 2 === 0" :x="LX + t * CM" y="118" text-anchor="middle" class="text">{{ t }}</text>
      </g>
      <text x="334" y="80" text-anchor="end" class="text">cm</text>
    </svg>

    <div v-if="regler" class="regler-kasten">
      <label class="regler">
        <span>Wellenlänge einstellen: {{ laenge(reglerLambda) }}</span>
        <input
          v-model.number="logRegler"
          type="range"
          :min="LOG_MIN"
          :max="LOG_MAX"
          step="0.05"
          :aria-valuetext="`${laenge(reglerLambda)}, ${reglerBand.name}`"
        />
      </label>
      <p class="anzeige">
        Bereich: <strong>{{ reglerBand.name }}</strong
        >. Je weiter nach unten, desto länger die Welle.
      </p>
      <svg
        class="wellenbild"
        viewBox="0 0 340 70"
        role="img"
        :aria-label="`Wellenbild, nicht maßstäblich: Eine Welle mit einer Länge von ${laenge(reglerLambda)}.`"
      >
        <path :d="wellenPfad(periode, 0, 340, 35, 24)" class="welle" />
      </svg>
      <p class="rand">Das Wellenbild ist gestaucht und nicht maßstäblich. Es zeigt nur: Kürzere Wellen liegen enger.</p>
    </div>

    <figcaption v-if="$slots['default']"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.spektrum {
  margin: 0;
  display: grid;
  gap: 0.75rem;
  max-width: 28rem;
}
.nur-text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.schalter {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.schalt {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
}
.schalt input {
  width: 1.25rem;
  height: 1.25rem;
}
.rand {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
.baender {
  list-style: none;
  margin: 0.25rem 0;
  padding: 0;
  display: grid;
  gap: 0.375rem;
}
.band {
  display: grid;
  grid-template-columns: 8.5rem 1fr;
  gap: 0.5rem;
  align-items: start;
  min-height: 2.5rem;
  padding: 0.375rem 0.5rem;
  background: var(--page-surface);
  border: 1px dashed var(--page-border);
  border-radius: 0.375rem;
}
.band.fenster {
  border: 3px solid var(--page-text);
}
.bname {
  font-weight: 600;
}
.tag {
  font-weight: 400;
  font-size: 0.85rem;
  color: var(--page-muted);
}
.inhalt {
  display: grid;
  gap: 0.125rem;
  min-width: 0;
  overflow-wrap: anywhere;
}
.sensor {
  font-style: italic;
}
.skala,
.lineal,
.wellenbild {
  width: 100%;
  height: auto;
  color: var(--page-text);
}
.skala .text,
.lineal .text {
  font-size: 14px;
  fill: currentColor;
}
.fett {
  font-weight: 700;
}
.achse {
  stroke: currentColor;
  stroke-width: 1.5;
}
.strich {
  stroke: currentColor;
  stroke-width: 1;
}
.bandfl {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 1;
}
.bandfl.fenster {
  fill: currentColor;
}
.leit {
  stroke: currentColor;
  stroke-width: 0.75;
  fill: none;
}
.gestrichelt {
  stroke-dasharray: 3 2;
}
.klammer {
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
}
.punkt {
  fill: currentColor;
}
.regler-punkt {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 3;
}
.welle {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}
.regler-kasten {
  display: grid;
  gap: 0.5rem;
}
.regler {
  display: grid;
  gap: 0.25rem;
}
.regler input {
  width: 100%;
  min-height: 2.75rem;
}
.anzeige {
  margin: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .schalt {
    transition: background 0.15s;
  }
}
</style>
