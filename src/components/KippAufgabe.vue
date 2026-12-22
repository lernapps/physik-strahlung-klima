<script setup lang="ts">
// Aufgabe an der Kipplandschaft. Die Logik steht in KippAufgabe.ts. Die Komponente ist nur die Eingabe: eine Skala des
// Reglers mit drei nummerierten Stellungen und je Stellung die Wahl zwischen Zustand A und B. „Prüfen“, die Rückmeldung und „Neue
// Aufgabe“ kommen vom Explainer. Nach einer richtigen Antwort läuft der Verlauf in Echtzeit: nach 2 s und 6 s die nächste
// Stellung, die Kugel rollt, wenn ihre Mulde verschwindet. Am Ende bleibt das Bild stehen.
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import Kipplandschaft from "./Kipplandschaft.vue";
import { check, generate } from "./KippAufgabe.ts";

const props = defineProps<{
  art: "rueckwaerts";
  /** Die Frage über der Zeichnung. Die Stellungen stehen an der Skala, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
type Mulde = "links" | "rechts";
const emit = defineEmits<{ answer: [Mulde[] | undefined] }>();

const task = computed(() => generate(props.seed, props));
/** Eigener Name der Optionsgruppen: Zwei Aufgaben auf einer Seite teilen sich keine Gruppe. */
const gruppe = useId();
const gewaehlt = ref<(Mulde | undefined)[]>([undefined, undefined, undefined]);
const vollstaendig = (g: (Mulde | undefined)[]): Mulde[] | undefined =>
  g.every((m) => m !== undefined) ? (g as Mulde[]) : undefined;
/** Gesperrt nur nach einer richtigen Antwort: Nach einer falschen ändert man die Wahl und prüft noch einmal. */
const geloest = computed(() => {
  const a = vollstaendig(gewaehlt.value);
  return props.checked && a !== undefined && check(task.value, a);
});
const anzeige = ref<number>(task.value.verlauf[0] as number);
const zeigeLandschaft = ref(false);
let timer: ReturnType<typeof setTimeout>[] = [];
let ruhig = false;
const stoppen = (): void => {
  timer.forEach(clearTimeout);
  timer = [];
};
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppen);

function waehle(i: number, m: Mulde): void {
  const g = [...gewaehlt.value];
  g[i] = m;
  gewaehlt.value = g;
  emit("answer", vollstaendig(g));
}
watch(
  () => props.seed,
  () => {
    stoppen();
    gewaehlt.value = [undefined, undefined, undefined];
    zeigeLandschaft.value = false;
    anzeige.value = task.value.verlauf[0] as number;
  },
);
watch(
  () => props.checked,
  (ja) => {
    stoppen();
    const antwort = vollstaendig(gewaehlt.value);
    if (!ja || antwort === undefined || !check(task.value, antwort)) {
      zeigeLandschaft.value = false;
      return;
    }
    const v = task.value.verlauf;
    anzeige.value = v[0] as number;
    zeigeLandschaft.value = true;
    if (ruhig) {
      anzeige.value = v[v.length - 1] as number;
      return;
    }
    // Echtzeit: nach 2 s und 6 s die nächste Stellung
    v.slice(1).forEach((s, i) => timer.push(setTimeout(() => (anzeige.value = s), (i + 1) * 4000 - 2000)));
  },
);

// Skala 0 bis 10: 32 px je Einheit; Marken in drei Reihen, damit sie sich nicht überlappen
const X = (v: number): number => 20 + v * 32;
const marken = computed(() => task.value.verlauf.map((v, i) => ({ v, n: i + 1, y: 22 + i * 24 })));
</script>

<template>
  <div class="kipp-aufgabe">
    <p>{{ frage }}</p>
    <svg
      class="skala"
      viewBox="0 0 360 150"
      role="img"
      :aria-label="`Eine Skala des Reglers von 0 bis 10 mit drei nummerierten Stellungen: ${task.verlauf.join(', dann ')}.`"
    >
      <line x1="20" y1="104" x2="340" y2="104" class="achse" />
      <g v-for="t in 11" :key="t">
        <line :x1="X(t - 1)" y1="104" :x2="X(t - 1)" y2="114" class="strich" />
        <text :x="X(t - 1)" y="132" text-anchor="middle" class="text">{{ t - 1 }}</text>
      </g>
      <g v-for="m in marken" :key="m.n">
        <line :x1="X(m.v)" :y1="m.y + 9" :x2="X(m.v)" y2="104" class="leit" />
        <circle :cx="X(m.v)" :cy="m.y" r="10" class="marke" />
        <text :x="X(m.v)" :y="m.y + 5" text-anchor="middle" class="text fett">{{ m.n }}</text>
      </g>
    </svg>
    <fieldset v-for="n in 3" :key="n" class="optionen">
      <legend>Nach Stellung {{ n }}</legend>
      <label v-for="m in ['links', 'rechts'] as const" :key="m" class="option">
        <input
          type="radio"
          :name="`${gruppe}-${n}`"
          :value="m"
          :checked="gewaehlt[n - 1] === m"
          :disabled="geloest"
          @change="waehle(n - 1, m)"
        />
        <span>{{ m === "links" ? "Zustand A (links)" : "Zustand B (rechts)" }}</span>
      </label>
    </fieldset>
    <Kipplandschaft
      v-if="zeigeLandschaft"
      name="Die Kipplandschaft: Der Regler läuft durch die drei Stellungen, die Kugel rollt."
      :regler="anzeige"
    />
  </div>
</template>

<style scoped>
.kipp-aufgabe {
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
.leit {
  stroke: currentColor;
  stroke-width: 1;
  stroke-dasharray: 3 2;
}
.marke {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 2;
}
.optionen {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem 1rem;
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
</style>
