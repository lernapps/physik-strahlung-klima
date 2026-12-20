<script setup lang="ts">
// Die Kipplandschaft: Eine Kugel liegt in einer von zwei Mulden. Der Regler kippt die Landschaft. Bei 8 verschwindet die
// linke Mulde, die Kugel rollt in die rechte; zurück rollt sie erst bei 2. Das Rollen läuft in Echtzeit: eine
// Modellzeiteinheit dauert 0,5 s. Rechnung: Strahlung.ts.
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { REGLER_MAX, bahn, dauerBahn, hoehe, kugelBei, ruhelage, zahl } from "./Strahlung.ts";

const props = defineProps<{
  /** Was gezeigt wird, für Bildschirmleser. */
  name: string;
  /** Reglerstellung, 0 bis 10. In der Aufgabe setzt die Aufgabe sie nacheinander. */
  regler?: number;
  /** Ob Lernende den Regler selbst stellen. */
  stellbar?: boolean;
  /** Ob die Kugel in der linken Mulde beginnt (sonst in der rechten). */
  rechts?: boolean;
}>();

const r = ref(props.regler ?? 5);
watch(
  () => props.regler,
  (v) => {
    if (v !== undefined) r.value = v;
  },
);

const x = ref(ruhelage(props.rechts ? "rechts" : "links", r.value));
let weg: number[] = [x.value];
const ms = ref(0);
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

// Echtzeit: nach jeder Änderung rollt die Kugel von ihrer Stelle den Weg, den die Landschaft vorgibt
watch(r, (neu) => {
  stoppen();
  weg = bahn(x.value, neu);
  if (ruhig) {
    x.value = weg[weg.length - 1] as number;
    return;
  }
  ms.value = 0;
  const start = performance.now();
  uhr = setInterval(() => {
    ms.value = performance.now() - start;
    x.value = kugelBei(weg, ms.value);
    if (ms.value >= dauerBahn(weg)) stoppen();
  }, 16);
});

// Zeichnung: x von −1,7 bis 1,7 auf 20 bis 340 px, die Höhe V von −1,2 bis 1,8 auf 190 bis 40 px
const PX = (a: number): number => 20 + ((a + 1.7) / 3.4) * 320;
const PY = (v: number): number => 40 + ((1.8 - v) / 3.0) * 150;
const kurve = computed(() => {
  const pts: string[] = [];
  for (let a = -1.7; a <= 1.7001; a += 0.05)
    pts.push(`${pts.length === 0 ? "M" : "L"}${PX(a).toFixed(1)},${PY(hoehe(a, r.value)).toFixed(1)}`);
  return pts.join(" ");
});
const kugel = computed(() => ({ cx: PX(x.value), cy: PY(hoehe(x.value, r.value)) - 9 }));
const zustand = computed(() => (x.value < 0 ? "A (links)" : "B (rechts)"));
const unterwegs = computed(() => ms.value < dauerBahn(weg) && uhr !== undefined);
const ticks = Array.from({ length: REGLER_MAX + 1 }, (_, i) => i);
</script>

<template>
  <figure class="kipp">
    <p class="nur-text">{{ name }} Die Kugel liegt in Zustand {{ zustand }}. Reglerstellung {{ zahl(r, 1) }}.</p>
    <svg
      class="landschaft"
      viewBox="0 0 360 230"
      role="img"
      :aria-label="`${name} Die Kugel liegt in Zustand ${zustand}.`"
    >
      <path :d="kurve" class="kurve" />
      <circle :cx="kugel.cx" :cy="kugel.cy" r="9" class="kugel" />
      <text x="20" y="214" class="text fett">Zustand A</text>
      <text x="340" y="214" text-anchor="end" class="text fett">Zustand B</text>
    </svg>
    <label v-if="stellbar" class="regler">
      <span>Regler: {{ zahl(r, 1) }}</span>
      <input v-model.number="r" type="range" min="0" max="10" step="0.1" :aria-valuetext="`${zahl(r, 1)} von 10`" />
      <span class="skala" aria-hidden="true"
        ><span v-for="t in ticks" :key="t">{{ t }}</span></span
      >
    </label>
    <p class="rand" aria-live="polite">
      Die Kugel liegt in Zustand {{ zustand }}.<template v-if="unterwegs">
        Sie rollt gerade, 1 Zeiteinheit des Modells sind 0,5 s.</template
      >
    </p>
  </figure>
</template>

<style scoped>
.kipp {
  margin: 0;
  display: grid;
  gap: 0.5rem;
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
.landschaft {
  width: 100%;
  height: auto;
  color: var(--page-text);
}
.kurve {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
}
.kugel {
  fill: currentColor;
}
.text {
  font-size: 14px;
  fill: currentColor;
}
.fett {
  font-weight: 700;
}
.regler {
  display: grid;
  gap: 0.25rem;
}
.regler input {
  width: 100%;
  min-height: 2.75rem;
}
.skala {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  padding: 0 0.4rem;
}
.rand {
  margin: 0;
  font-size: 0.9rem;
}
</style>
