<script setup lang="ts">
// Vorhersage am Wärmestrahler. Die Logik steht in WaermeAufgabe.ts. Die Komponente ist nur die Eingabe: eine Skala in K
// mit zwei Marken und vier Optionen. „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen vom Explainer. Nach einer
// richtigen Antwort läuft die Erhitzung in Echtzeit (4 s) und bleibt am Ende stehen; bei reduzierter Bewegung steht
// gleich der Endzustand da.
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Waermestrahler from "./Waermestrahler.vue";
import { angaben, check, generate } from "./WaermeAufgabe.ts";
import { liesZahl } from "./SpektrumAufgabe.ts";
import { LAUF_MS, laufT, paarPlaetze } from "./Strahlung.ts";

const props = defineProps<{
  art: "vorhersage";
  /** Die Frage über der Zeichnung. Die Temperaturen stehen an der Skala, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [number | undefined] }>();

const task = computed(() => generate(props.seed, props));
const gewaehlt = ref<number | undefined>(undefined);
/** Gesperrt nur nach einer richtigen Antwort: Nach einer falschen ändert man die Zahl und prüft noch einmal. */
const geloest = computed(() => props.checked && gewaehlt.value !== undefined && check(task.value, gewaehlt.value));
const text = ref("");
const tAnim = ref<number | undefined>(undefined);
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

function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  gewaehlt.value = liesZahl(text.value);
  emit("answer", gewaehlt.value);
}
watch(
  () => props.seed,
  () => {
    stoppen();
    gewaehlt.value = undefined;
    text.value = "";
    tAnim.value = undefined;
  },
);
// nach einer richtigen Antwort läuft die Erhitzung in der Zeit der Uhr
watch(
  () => props.checked,
  (ja) => {
    stoppen();
    if (!ja || gewaehlt.value === undefined || !check(task.value, gewaehlt.value)) {
      tAnim.value = undefined;
      return;
    }
    const { T1, T2 } = task.value;
    if (ruhig) {
      tAnim.value = T2;
      return;
    }
    tAnim.value = T1;
    const start = performance.now();
    uhr = setInterval(() => {
      const ms = performance.now() - start;
      tAnim.value = laufT(T1, T2, ms, LAUF_MS);
      if (ms >= LAUF_MS) stoppen();
    }, 16);
  },
);

// Skala in K von 0 bis 1500: 320 px; Striche alle 50 K, längere alle 100 K, beschriftet alle 500 K
const X0 = 20;
const px = (T: number): number => X0 + (T / 1500) * 320;
const striche = Array.from({ length: 31 }, (_, i) => i * 50);
const plaetze = computed(() => paarPlaetze(px(task.value.T1), px(task.value.T2), 62));
</script>

<template>
  <div class="waerme-aufgabe">
    <p>{{ frage }}</p>
    <svg
      class="skala"
      viewBox="0 0 360 120"
      role="img"
      :aria-label="`Eine Skala der Temperatur in K von 0 bis 1500 mit zwei Marken. ${angaben(task)}`"
    >
      <line :x1="X0" y1="60" :x2="X0 + 320" y2="60" class="achse" />
      <g v-for="t in striche" :key="t">
        <line :x1="px(t)" y1="60" :x2="px(t)" :y2="t % 500 === 0 ? 74 : t % 100 === 0 ? 69 : 65" class="strich" />
        <text v-if="t % 500 === 0" :x="px(t)" y="92" text-anchor="middle" class="text">{{ t }}</text>
      </g>
      <text x="340" y="112" text-anchor="end" class="text">Temperatur in K</text>
      <path :d="`M${px(task.T1)},56 l-6,-12 h12 z`" class="zeiger" />
      <text :x="plaetze.vorher.x" :y="plaetze.vorher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        vorher
      </text>
      <path :d="`M${px(task.T2)},56 l-6,-12 h12 z`" class="zeiger leer" />
      <text :x="plaetze.nachher.x" :y="plaetze.nachher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        nachher
      </text>
    </svg>

    <label class="zahl">
      <span>Deine Antwort (mal so viel)</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" :disabled="geloest" @input="eingabe" />
    </label>

    <Waermestrahler
      v-if="tAnim !== undefined"
      name="Der Strahler wird erhitzt: Die Zeiger der beiden Skalen wandern mit der Temperatur."
      :T="tAnim"
      ohne-werte
    />
    <p v-if="tAnim !== undefined" class="rand">
      Die Skala der Leistung wächst in Zehnerschritten: Jeder Strich ist zehnmal so viel.
    </p>
  </div>
</template>

<style scoped>
.waerme-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.skala {
  width: 100%;
  height: auto;
  max-width: 28rem;
  color: var(--page-text);
}
.text {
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
.zeiger {
  fill: currentColor;
}
.zeiger.leer {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 2;
}
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 16rem;
}
.zahl input {
  min-height: 2.75rem;
}
.optionen-alt {
  display: grid;
  gap: 0.375rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
}
.option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
}
.option input {
  width: 1.25rem;
  height: 1.25rem;
}
.rand {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
</style>
