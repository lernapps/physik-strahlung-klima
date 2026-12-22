<script setup lang="ts">
// Die Strahlungsbilanz der Erde: Sonne, Erde und (auf Wunsch) eine Lufthülle. Pfeile zeigen, was ankommt, zurückgeworfen
// und abgestrahlt wird; die Dicke eines Pfeils gehört zur Zahl darunter. Stellt man Albedo oder CO₂ um, nähert sich die
// Temperatur dem neuen Gleichgewicht, in Echtzeit: eine Runde dauert 2 s. Rechnung: Strahlung.ts.
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ALBEDO0, PPM0, RUNDEN, RUNDE_MS, fluesse, gleichgewicht, temperaturBei, zahl } from "./Strahlung.ts";

const props = defineProps<{
  /** Was gezeigt wird, für Bildschirmleser. */
  name: string;
  /** Ob eine Lufthülle da ist. */
  luft: boolean;
  /** Rückstrahlvermögen (Albedo) zu Beginn, 0 bis 1. */
  albedo?: number;
  /** CO₂-Gehalt der Luft zu Beginn in ppm. */
  ppm?: number;
  /** Was Lernende einstellen: Albedo und CO₂. */
  stellbar?: ("albedo" | "ppm")[];
  /** Blendet die Zahlen unter den Pfeilen und am Thermometer aus (in Aufgaben). */
  ohneWerte?: boolean;
}>();

const st = (k: "albedo" | "ppm"): boolean => (props.stellbar ?? []).includes(k);
const albedo = ref(props.albedo ?? ALBEDO0);
// der CO₂-Regler läuft in Verdopplungen: 0 ist 280 ppm
const regler = ref(Math.log2((props.ppm ?? PPM0) / PPM0));
const ppm = computed(() => PPM0 * 2 ** regler.value);
const lage = computed(() => ({ albedo: albedo.value, luft: props.luft, ppm: ppm.value }));
const Tziel = computed(() => gleichgewicht(lage.value));

watch(
  () => props.albedo,
  (a) => {
    if (a !== undefined) albedo.value = a;
  },
);
watch(
  () => props.ppm,
  (p) => {
    if (p !== undefined) regler.value = Math.log2(p / PPM0);
  },
);

// Echtzeit: `ms` ist die Zeit seit der letzten Änderung. Unendlich heißt: das Gleichgewicht ist erreicht.
const T0 = ref(Tziel.value);
const ms = ref(Number.POSITIVE_INFINITY);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
const stoppen = (): void => {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
};
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppen);
watch(Tziel, (neu, alt) => {
  stoppen();
  if (ruhig) {
    T0.value = neu;
    ms.value = Number.POSITIVE_INFINITY;
    return;
  }
  T0.value = temperaturBei(T0.value, alt, ms.value);
  ms.value = 0;
  const start = performance.now();
  uhr = setInterval(() => {
    ms.value = performance.now() - start;
    if (ms.value >= RUNDEN * RUNDE_MS) {
      ms.value = Number.POSITIVE_INFINITY;
      stoppen();
    }
  }, 16);
});

const T = computed(() => temperaturBei(T0.value, Tziel.value, ms.value));
const f = computed(() => fluesse(lage.value, T.value));
const laeuft = computed(() => Number.isFinite(ms.value));
const runde = computed(() => Math.min(RUNDEN, Math.floor(ms.value / RUNDE_MS) + 1));
const celsius = computed(() => T.value - 273.15);

// Zeichnung (viewBox 360 × 340)
const dicke = (w: number): number => Math.min(11, Math.max(1.5, 1.5 + w / 45));
const SPALTEN = computed(() =>
  props.luft
    ? { ein: 36, zurueck: 108, boden: 180, all: 252, gegen: 324 }
    : { ein: 60, zurueck: 150, boden: 270, all: 0, gegen: 0 },
);
const BODEN = 230;
const LUFT_UNTEN = 126;
const LUFT_OBEN = 96;
const OBEN = 26;
const pfeile = computed(() => {
  const s = SPALTEN.value;
  const liste = [
    { name: "Sonne", x: s.ein, von: OBEN, bis: BODEN - 2, w: f.value.ein },
    { name: "zurück", x: s.zurueck, von: BODEN - 2, bis: OBEN, w: f.value.reflektiert },
  ];
  if (props.luft) {
    liste.push(
      { name: "Boden", x: s.boden, von: BODEN - 2, bis: LUFT_UNTEN + 2, w: f.value.boden },
      { name: "ins All", x: s.all, von: LUFT_OBEN - 2, bis: OBEN, w: f.value.allAus },
      { name: "Luft ↓", x: s.gegen, von: LUFT_UNTEN + 2, bis: BODEN - 2, w: f.value.gegen },
    );
  } else liste.push({ name: "Erde", x: s.boden, von: BODEN - 2, bis: OBEN, w: f.value.boden });
  return liste.map((p) => {
    const d = Math.sign(p.bis - p.von);
    const b = dicke(p.w);
    return {
      ...p,
      b,
      kopf: `${p.x - b - 4},${p.bis - d * (b + 8)} ${p.x + b + 4},${p.bis - d * (b + 8)} ${p.x},${p.bis}`,
      schaft: p.bis - d * (b + 8),
    };
  });
});
// Thermometer: −30 °C bis 40 °C, 320 px
// Skala von −60 °C bis 40 °C: Auch eine helle Erde ohne Lufthülle (Albedo bis 0,7) liegt noch auf der Skala
const TX = (c: number): number => 20 + ((Math.max(-60, Math.min(40, c)) + 60) / 100) * 320;
const tickC = Array.from({ length: 21 }, (_, i) => -60 + i * 5);

const beschreibung = computed(
  () =>
    `${props.name} Albedo ${zahl(albedo.value, 2)}${props.luft ? `, CO₂ ${zahl(ppm.value, 0)} ppm` : ", ohne Lufthülle"}.` +
    (!props.ohneWerte
      ? ` Die Erde nimmt ${zahl(f.value.aufgenommen, 0)} W/m² auf und gibt ${zahl(f.value.allAus, 0)} W/m² ab. Temperatur ${zahl(celsius.value, 1)} °C.`
      : ""),
);
</script>

<template>
  <figure class="bilanz">
    <p class="nur-text">{{ beschreibung }}</p>

    <label v-if="st('albedo')" class="regler">
      <span
        >Rückstrahlvermögen (Albedo): {{ zahl(albedo, 2) }} ({{ zahl(albedo * 100, 0) }} % werden zurückgeworfen)</span
      >
      <input v-model.number="albedo" type="range" min="0.05" max="0.8" step="0.01" />
    </label>
    <label v-if="st('ppm')" class="regler">
      <span>CO₂ in der Luft: {{ zahl(ppm, 0) }} ppm</span>
      <input
        v-model.number="regler"
        type="range"
        min="-1"
        max="2"
        step="0.01"
        :aria-valuetext="`${zahl(ppm, 0)} ppm`"
      />
    </label>

    <svg class="erde" viewBox="0 0 360 354" role="img" :aria-label="beschreibung">
      <text v-if="!ohneWerte" x="352" y="14" text-anchor="end" class="text">Zahlen in W/m²</text>
      <rect x="8" :y="BODEN" width="344" height="18" class="boden" />
      <text x="14" :y="BODEN + 13" class="text">Erdoberfläche</text>
      <g v-if="luft">
        <rect x="8" :y="LUFT_OBEN" width="344" :height="LUFT_UNTEN - LUFT_OBEN" class="luft" />
        <text x="352" :y="LUFT_OBEN - 6" text-anchor="end" class="text">Lufthülle</text>
      </g>
      <g v-for="p in pfeile" :key="p.name">
        <line :x1="p.x" :y1="p.von" :x2="p.x" :y2="p.schaft" :stroke-width="p.b * 2" class="pfeil" />
        <polygon :points="p.kopf" class="pfeilkopf" />
        <text :x="p.x" y="268" text-anchor="middle" class="text fett">{{ p.name }}</text>
        <text v-if="!ohneWerte" :x="p.x" y="284" text-anchor="middle" class="text">{{ zahl(p.w, 0) }}</text>
      </g>
      <text x="20" y="306" class="text">Temperatur der Erdoberfläche in °C</text>
      <rect x="20" y="326" width="320" height="6" class="boden" />
      <path :d="`M${TX(celsius)},324 l-6,-9 h12 z`" class="pfeilkopf" />
      <g v-for="c in tickC" :key="c">
        <line :x1="TX(c)" y1="332" :x2="TX(c)" :y2="c % 10 === 0 ? 340 : 337" class="strich" />
        <text v-if="c % 20 === 0" :x="TX(c)" y="352" text-anchor="middle" class="text">{{ c }}</text>
      </g>
    </svg>

    <p v-if="!ohneWerte" class="wert">
      Die Erde nimmt <strong>{{ zahl(f.aufgenommen, 0) }}</strong> W/m² auf und gibt
      <strong>{{ zahl(f.allAus, 0) }}</strong> W/m² ab. Temperatur: <strong>{{ zahl(celsius, 1) }} °C</strong>.
    </p>
    <p v-if="laeuft" class="rand">
      Runde {{ runde }} von {{ RUNDEN }}, jede Runde dauert 2 s. Eine Runde ist ein Rechenschritt, kein Jahr: In
      Wirklichkeit dauert die Anpassung Jahrzehnte bis Jahrhunderte.
    </p>
    <dl v-if="!ohneWerte" class="legende">
      <div>
        <dt>Sonne</dt>
        <dd>Strahlung der Sonne, die auf die Erde trifft (Mittel über die ganze Erde)</dd>
      </div>
      <div>
        <dt>zurück</dt>
        <dd>der Teil, den Wolken, Eis und Land zurückwerfen (so viel, wie die Albedo sagt)</dd>
      </div>
      <div v-if="!luft">
        <dt>Erde</dt>
        <dd>Wärmestrahlung, die die Erde ins All abgibt</dd>
      </div>
      <template v-else>
        <div>
          <dt>Boden</dt>
          <dd>Wärmestrahlung der Erdoberfläche</dd>
        </div>
        <div>
          <dt>ins All</dt>
          <dd>alles, was die Erde ins All abgibt</dd>
        </div>
        <div>
          <dt>Luft ↓</dt>
          <dd>Gegenstrahlung: Wärmestrahlung der Lufthülle zum Boden</dd>
        </div>
      </template>
    </dl>
  </figure>
</template>

<style scoped>
.bilanz {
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
.regler {
  display: grid;
  gap: 0.25rem;
}
.regler input {
  width: 100%;
  min-height: 2.75rem;
}
.erde {
  width: 100%;
  height: auto;
  color: var(--page-text);
}
.text {
  font-size: 14px;
  fill: currentColor;
}
.fett {
  font-weight: 700;
}
.sonne {
  fill: currentColor;
}
.boden {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 1.5;
}
.luft {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-dasharray: 6 4;
}
.pfeil {
  stroke: currentColor;
}
.pfeilkopf {
  fill: currentColor;
}
.strich {
  stroke: currentColor;
  stroke-width: 1;
}
.wert {
  margin: 0;
}
.rand {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
.legende {
  margin: 0;
  display: grid;
  gap: 0.25rem;
  font-size: 0.9rem;
}
.legende div {
  display: grid;
  grid-template-columns: 4.5rem 1fr;
  gap: 0.5rem;
}
.legende dt {
  font-weight: 700;
}
.legende dd {
  margin: 0;
}
</style>
