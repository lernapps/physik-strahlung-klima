<script setup lang="ts">
// Aufgaben an der Spektrum-Leiste. Die Logik steht in SpektrumAufgabe.ts. Die Komponente ist nur die Eingabe der
// Aufgabe: Sie zeigt die Leiste, das Wellenbild oder die Liste und sendet die Antwort mit `answer`; „Prüfen“, die
// Rückmeldung und „Neue Aufgabe“ kommen vom Explainer.
import { computed, ref, useId, watch } from "vue";
import Spektrum from "./Spektrum.vue";
import { angaben, check, frageText, generate, liesZahl } from "./SpektrumAufgabe.ts";
import type { Answer } from "./SpektrumAufgabe.ts";

const props = defineProps<{
  /** sensor: Sensor wählen; quelle: Strahlung zum Sensor finden; messen: Wellenlänge am Lineal; faktor: wievielmal länger; energie: wievielmal mehr Energie; ordnen: Quellen sortieren. */
  art: "sensor" | "quelle" | "messen" | "faktor" | "energie" | "ordnen";
  /** Die Frage über der Zeichnung. Die Zahlen stehen in der Zeichnung, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [string | number | string[] | undefined] }>();

const task = computed(() => generate(props.seed, props));
/** Eigener Name der Optionsgruppe: Zwei Aufgaben auf einer Seite teilen sich keine Gruppe. */
const gruppe = useId();
const text = ref("");
const gewaehlt = ref<string[]>([]);
const option = ref<string | undefined>(undefined);
/** Die zuletzt gesendete Antwort. Gesperrt wird nur nach einer richtigen: Nach einer falschen ändert man sie. */
const aktuell = ref<Answer | undefined>(undefined);
const geloest = computed(() => props.checked && aktuell.value !== undefined && check(task.value, aktuell.value));
function sende(a: Answer | undefined): void {
  aktuell.value = a;
  emit("answer", a);
}
watch(
  () => props.seed,
  () => {
    text.value = "";
    gewaehlt.value = [];
    option.value = undefined;
    aktuell.value = undefined;
  },
);

function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  sende(liesZahl(text.value));
}
function waehle(id: string): void {
  option.value = id;
  sende(id);
}
function antippen(id: string): void {
  if (gewaehlt.value.includes(id) || geloest.value) return;
  gewaehlt.value = [...gewaehlt.value, id];
  sende(gewaehlt.value.length === task.value.optionen.length ? gewaehlt.value : undefined);
}
function zuruecksetzen(): void {
  gewaehlt.value = [];
  sende(undefined);
}
const einheit = computed(() => (props.art === "messen" ? "cm" : "mal"));
</script>

<template>
  <div class="spektrum-aufgabe">
    <p>{{ frageText(task, props) }}</p>
    <p class="nur-text">{{ angaben(task) }}</p>

    <Spektrum
      v-if="art === 'sensor' || art === 'quelle'"
      :name="
        art === 'sensor'
          ? 'Die Bereiche der Strahlung ohne Namen, kurze Wellen oben, das Fenster des Auges benannt. Eine Strahlung X ist markiert.'
          : 'Die Bereiche der Strahlung ohne Namen, kurze Wellen oben, das Fenster des Auges benannt. Vier Strahlungen sind markiert.'
      "
      art="baender"
      :marken="task.marken"
      ohne-wert
      ohne-bereich
    />
    <Spektrum
      v-else-if="art === 'messen'"
      name="Ein Wellenbild über einem Lineal in cm. Die Berge und Täler der Welle sind mit Punkten markiert."
      art="welle"
      :welle="task.welle!"
    />
    <Spektrum
      v-else-if="art === 'faktor' || art === 'energie'"
      name="Die Skala der Wellenlänge. Zwei Marken, A und B, liegen auf Strichen der Skala."
      art="skala"
      :marken="task.marken"
      ohne-wert
      wenig-beschriftung
    />

    <fieldset v-if="art === 'sensor' || art === 'quelle'" class="optionen">
      <legend>{{ art === "sensor" ? "Welcher Sensor?" : "Welche Strahlung?" }}</legend>
      <label v-for="o in task.optionen" :key="o.id" class="option">
        <input
          type="radio"
          :name="gruppe"
          :value="o.id"
          :checked="option === o.id"
          :disabled="geloest"
          @change="waehle(o.id)"
        />
        <span>{{ o.name }}</span>
      </label>
    </fieldset>

    <label v-else-if="art !== 'ordnen'" class="zahl">
      <span>Deine Antwort ({{ einheit }})</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" :disabled="geloest" @input="eingabe" />
    </label>

    <div v-else class="ordnen">
      <p class="rand">Tippe die Quellen in der gefragten Reihenfolge an.</p>
      <ol class="gewaehlt" aria-label="Deine Reihenfolge">
        <li v-for="id in gewaehlt" :key="id">{{ task.optionen.find((o) => o.id === id)?.name }}</li>
      </ol>
      <div class="knoepfe">
        <button
          v-for="o in task.optionen"
          :key="o.id"
          type="button"
          class="knopf"
          :disabled="gewaehlt.includes(o.id) || geloest"
          @click="antippen(o.id)"
        >
          {{ o.name }}
        </button>
      </div>
      <button type="button" class="knopf zurueck" :disabled="gewaehlt.length === 0 || geloest" @click="zuruecksetzen">
        Neu ordnen
      </button>
    </div>
  </div>
</template>

<style scoped>
.nur-text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.spektrum-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.optionen {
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
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 16rem;
}
.zahl input {
  min-height: 2.75rem;
}
.knoepfe {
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
.knopf:disabled {
  opacity: 0.5;
}
.zurueck {
  justify-self: start;
}
.gewaehlt {
  margin: 0;
  padding-left: 1.5rem;
  min-height: 1.5rem;
}
.rand {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
</style>
