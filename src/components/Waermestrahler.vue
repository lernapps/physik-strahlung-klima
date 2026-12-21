<script setup lang="ts">
// Der Wärmestrahler: Ein Körper hat eine Temperatur, gibt Wärmestrahlung ab, und zwei Skalen zeigen die abgestrahlte
// Leistung je m² und die Wellenlänge der stärksten Strahlung. Beide Skalen sind logarithmisch, die Zeiger gehören zu
// den Skalen. Die Rechnung steht in Strahlung.ts, dieselbe, mit der WaermeAufgabe prüft.
import { computed, ref, watch } from "vue";
import { kelvin, laenge, lambdaMax, leistung, leistungText, zahl } from "./Strahlung.ts";

const props = defineProps<{
  /** Was gezeigt wird, für Bildschirmleser. */
  name: string;
  /** Die Temperatur in K (Start oder fest, wenn nichts stellbar ist). */
  T?: number;
  /** Ob ein Regler für die Temperatur da ist. */
  stellbar?: boolean;
  /** Knöpfe für Körper (Eiswürfel, Mensch, Herdplatte, Glühfaden, Sonne). */
  koerper?: boolean;
  /** Blendet die Zahlen neben den Zeigern aus (in Aufgaben). */
  ohneWerte?: boolean;
}>();

const T = ref(props.T ?? 300);
watch(
  () => props.T,
  (t) => {
    if (t !== undefined) T.value = t;
  },
);

const KOERPER = [
  { name: "Eiswürfel", T: 273 },
  { name: "Mensch", T: 310 },
  { name: "Herdplatte", T: 570 },
  { name: "Glühfaden", T: 2800 },
  { name: "Sonne", T: 5800 },
];

const P = computed(() => leistung(T.value));
const L = computed(() => lambdaMax(T.value));
const celsius = computed(() => T.value - kelvin(0));

// Skala 1: Leistung 10 bis 10^8 W/m², 40 px je Zehnerpotenz; Skala 2: Wellenlänge 100 nm bis 1 mm, 80 px je Zehnerpotenz
const X0 = 20;
const x1 = (p: number): number => X0 + (Math.log10(Math.max(10, Math.min(1e8, p))) - 1) * 40;
const x2 = (l: number): number => X0 + (Math.log10(Math.max(1e-7, Math.min(1e-3, l))) + 7) * 80;
const marken1 = [
  { p: 10, t: "10" },
  { p: 1e3, t: "10³" },
  { p: 1e5, t: "10⁵" },
  { p: 1e7, t: "10⁷" },
];
const marken2 = [
  { l: 1e-7, t: "100 nm" },
  { l: 1e-6, t: "1 µm" },
  { l: 1e-5, t: "10 µm" },
  { l: 1e-4, t: "100 µm" },
  { l: 1e-3, t: "1 mm" },
];
const zehner1 = Array.from({ length: 8 }, (_, i) => 10 ** (i + 1));
const zehner2 = [1e-7, 1e-6, 1e-5, 1e-4, 1e-3];

const beschreibung = computed(
  () =>
    `${props.name} Temperatur ${zahl(T.value, 0)} K. Abgestrahlte Leistung ${leistungText(P.value)} W/m². Stärkste Strahlung bei einer Wellenlänge von ${laenge(L.value)}.`,
);
</script>

<template>
  <figure class="waermestrahler">
    <p class="nur-text">{{ beschreibung }}</p>

    <div v-if="koerper" class="koerper" role="group" aria-label="Körper wählen">
      <button v-for="k in KOERPER" :key="k.name" type="button" class="knopf" @click="T = k.T">{{ k.name }}</button>
    </div>

    <label v-if="stellbar" class="regler">
      <span>Temperatur: {{ zahl(T, 0) }} K = {{ zahl(celsius, 0) }} °C</span>
      <input v-model.number="T" type="range" min="200" max="6000" step="10" :aria-valuetext="`${zahl(T, 0)} K`" />
    </label>
    <p v-else-if="!ohneWerte" class="wert">Temperatur: {{ zahl(T, 0) }} K = {{ zahl(celsius, 0) }} °C</p>

    <svg class="skalen" viewBox="0 0 360 214" role="img" :aria-label="beschreibung">
      <text x="20" y="16" class="text fett">Abgestrahlte Leistung je m²</text>
      <text x="340" y="16" text-anchor="end" class="text">in W/m²</text>
      <rect :x="X0" y="56" width="320" height="14" class="spur" />
      <rect :x="X0" y="56" :width="x1(P) - X0" height="14" class="fuell" />
      <path :d="`M${x1(P)},52 l-6,-12 h12 z`" class="zeiger" />
      <g v-for="z in zehner1" :key="z">
        <line :x1="x1(z)" y1="70" :x2="x1(z)" y2="76" class="strich" />
      </g>
      <g v-for="m in marken1" :key="m.p">
        <line :x1="x1(m.p)" y1="70" :x2="x1(m.p)" y2="82" class="strich" />
        <text :x="x1(m.p)" y="98" text-anchor="middle" class="text">{{ m.t }}</text>
      </g>
      <text
        v-if="!ohneWerte"
        :x="Math.min(340, Math.max(20, x1(P)))"
        y="34"
        :text-anchor="x1(P) > 250 ? 'end' : 'start'"
        class="text fett"
      >
        {{ leistungText(P) }} W/m²
      </text>

      <text x="20" y="128" class="text fett">Stärkste Strahlung bei der Wellenlänge</text>
      <rect :x="X0" y="152" width="320" height="14" class="spur" />
      <rect :x="x2(3.8e-7)" y="152" :width="x2(7.8e-7) - x2(3.8e-7)" height="14" class="fenster" />
      <text :x="(x2(3.8e-7) + x2(7.8e-7)) / 2" y="148" text-anchor="middle" class="text klein">sichtbar</text>
      <path :d="`M${x2(L)},164 l-6,12 h12 z`" class="zeiger" />
      <g v-for="z in zehner2" :key="z">
        <line :x1="x2(z)" y1="166" :x2="x2(z)" y2="172" class="strich" />
      </g>
      <g v-for="m in marken2" :key="m.l">
        <line :x1="x2(m.l)" y1="166" :x2="x2(m.l)" y2="178" class="strich" />
        <text :x="x2(m.l)" y="194" :text-anchor="m.l === 1e-7 ? 'start' : m.l === 1e-3 ? 'end' : 'middle'" class="text">
          {{ m.t }}
        </text>
      </g>
    </svg>
    <p v-if="!ohneWerte" class="wert">Stärkste Strahlung bei {{ laenge(L) }}.</p>
  </figure>
</template>

<style scoped>
.waermestrahler {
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
.koerper {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.knopf {
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
}
.regler {
  display: grid;
  gap: 0.25rem;
}
.regler input {
  width: 100%;
  min-height: 2.75rem;
}
.wert {
  margin: 0;
}
.skalen {
  width: 100%;
  height: auto;
  color: var(--page-text);
}
.text {
  font-size: 14px;
  fill: currentColor;
}
.klein {
  font-size: 14px;
}
.fett {
  font-weight: 700;
}
.spur {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 1.5;
}
.fuell {
  fill: currentColor;
  opacity: 0.35;
}
.fenster {
  fill: none;
  stroke: currentColor;
  stroke-width: 4;
}
.zeiger {
  fill: currentColor;
}
.strich {
  stroke: currentColor;
  stroke-width: 1;
}
</style>
