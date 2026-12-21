<script setup lang="ts">
// Aufgaben an der Strahlungsbilanz. Die Logik steht in BilanzAufgabe.ts. Die Komponente ist nur die Eingabe: Sie zeigt
// die Zeichnung und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen vom Explainer.
// Nach einer richtigen Vorhersage läuft die Erde in Echtzeit (eine Runde 2 s) in ihr neues Gleichgewicht und bleibt dort.
import { computed, ref, watch } from "vue";
import Strahlungsbilanz from "./Strahlungsbilanz.vue";
import { check, frageText, generate } from "./BilanzAufgabe.ts";
import { liesZahl } from "./SpektrumAufgabe.ts";
import { paarPlaetze, zahl } from "./Strahlung.ts";

const props = defineProps<{
  /** lesen: Pfeile lesen; albedo: Vorhersage bei anderem Rückstrahlvermögen; verdopplung: Vorhersage bei anderem CO₂-Gehalt. */
  art: "lesen" | "albedo" | "verdopplung";
  /** Die Frage über der Zeichnung. Die Zahlen stehen in der Zeichnung, nicht hier. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [string | number | undefined] }>();

const task = computed(() => generate(props.seed, props));
const text = ref("");
const option = ref<string | undefined>(undefined);
const antwort = ref<string | number | undefined>(undefined);
watch(
  () => props.seed,
  () => {
    text.value = "";
    option.value = undefined;
    antwort.value = undefined;
  },
);
function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  const z = liesZahl(text.value);
  antwort.value = z;
  emit("answer", z);
}
function waehle(id: string): void {
  option.value = id;
  antwort.value = id;
  emit("answer", id);
}

// Nach einer richtigen Antwort ändert sich die Erde; vorher steht sie im Zustand „vorher“.
const richtig = computed(() => props.checked && antwort.value !== undefined && check(task.value, antwort.value));
const albedoAnzeige = computed(() =>
  task.value.art === "albedo" ? Number(task.value.daten[richtig.value ? "nachher" : "vorher"]) : 0.3,
);
const ppmAnzeige = computed(() =>
  task.value.art === "verdopplung" ? Number(task.value.daten[richtig.value ? "nachher" : "vorher"]) : 280,
);

// Pfeile der Art „lesen“
const d = computed(() => task.value.daten);
const dicke = (w: number): number => Math.min(11, Math.max(1.5, 1.5 + w / 45));
const lesePfeile = computed(() =>
  [
    { name: "Sonne", x: 60, von: 20, bis: 196, w: Number(d.value["ein"]) },
    { name: "zurück", x: 150, von: 196, bis: 20, w: Number(d.value["zurueck"]) },
    { name: "Erde", x: 270, von: 196, bis: 20, w: Number(d.value["abgabe"]) },
  ].map((p) => {
    const dir = Math.sign(p.bis - p.von);
    const b = dicke(p.w);
    const schaft = p.bis - dir * (b + 8);
    return { ...p, b, schaft, kopf: `${p.x - b - 4},${schaft} ${p.x + b + 4},${schaft} ${p.x},${p.bis}` };
  }),
);

// Skalen der Arten „albedo“ und „verdopplung“
const AX = (a: number): number => 20 + a * 320;
const PX = (p: number): number => 20 + (Math.log2(p / 140) / 3) * 320;
const plaetze = computed(() => {
  const t = task.value;
  if (t.art === "lesen") return paarPlaetze(0, 0);
  const f = t.art === "albedo" ? AX : PX;
  return paarPlaetze(f(Number(t.daten["vorher"])), f(Number(t.daten["nachher"])), 62);
});
</script>

<template>
  <div class="bilanz-aufgabe">
    <p>{{ frageText(task, props) }}</p>

    <svg
      v-if="art === 'lesen'"
      class="zeichnung"
      viewBox="0 0 360 262"
      role="img"
      aria-label="Die Erde mit drei Pfeilen: Sonne, zurück und Erde (abgegeben), mit Zahlen in W/m² und dem Rückstrahlvermögen."
    >
      <text x="352" y="14" text-anchor="end" class="text">Zahlen in W/m²</text>
      <rect x="8" y="196" width="344" height="18" class="boden" />
      <text x="14" y="209" class="text">Erdoberfläche</text>
      <g v-for="p in lesePfeile" :key="p.name">
        <line :x1="p.x" :y1="p.von" :x2="p.x" :y2="p.schaft" :stroke-width="p.b * 2" class="pfeil" />
        <polygon :points="p.kopf" class="pfeilkopf" />
        <text :x="p.x" y="236" text-anchor="middle" class="text fett">{{ p.name }}</text>
        <text :x="p.x" y="254" text-anchor="middle" class="text">
          {{ p.name === "zurück" ? `Albedo ${zahl(Number(d["albedo"]), 2)}` : p.w }}
        </text>
      </g>
    </svg>

    <svg
      v-else-if="art === 'albedo'"
      class="zeichnung klein"
      viewBox="0 0 360 112"
      role="img"
      aria-label="Eine Skala des Rückstrahlvermögens in Prozent mit zwei Marken: vorher und nachher."
    >
      <line x1="20" y1="60" x2="340" y2="60" class="achse" />
      <g v-for="i in 11" :key="i">
        <line :x1="AX((i - 1) / 10)" y1="60" :x2="AX((i - 1) / 10)" :y2="(i - 1) % 2 === 0 ? 72 : 67" class="strich" />
        <text v-if="(i - 1) % 2 === 0" :x="AX((i - 1) / 10)" y="90" text-anchor="middle" class="text">
          {{ (i - 1) * 10 }}
        </text>
      </g>
      <text x="20" y="108" class="text">Rückstrahlvermögen in %</text>
      <path :d="`M${AX(Number(d['vorher']))},56 l-6,-12 h12 z`" class="pfeilkopf" />
      <text :x="plaetze.vorher.x" :y="plaetze.vorher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        vorher
      </text>
      <path :d="`M${AX(Number(d['nachher']))},56 l-6,-12 h12 z`" class="leer" />
      <text :x="plaetze.nachher.x" :y="plaetze.nachher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        nachher
      </text>
    </svg>

    <svg
      v-else
      class="zeichnung klein"
      viewBox="0 0 360 112"
      role="img"
      aria-label="Eine Skala des CO₂-Gehalts in ppm mit zwei Marken: vorher und nachher."
    >
      <line x1="20" y1="60" x2="340" y2="60" class="achse" />
      <g v-for="p in [140, 280, 560, 1120]" :key="p">
        <line :x1="PX(p)" y1="60" :x2="PX(p)" y2="74" class="strich" />
        <text :x="PX(p)" y="92" :text-anchor="p === 140 ? 'start' : p === 1120 ? 'end' : 'middle'" class="text">
          {{ p }}
        </text>
      </g>
      <text x="20" y="108" class="text">CO₂ in ppm</text>
      <path :d="`M${PX(Number(d['vorher']))},56 l-6,-12 h12 z`" class="pfeilkopf" />
      <text :x="plaetze.vorher.x" :y="plaetze.vorher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        vorher
      </text>
      <path :d="`M${PX(Number(d['nachher']))},56 l-6,-12 h12 z`" class="leer" />
      <text :x="plaetze.nachher.x" :y="plaetze.nachher.reihe === 0 ? 38 : 18" text-anchor="middle" class="text fett">
        nachher
      </text>
    </svg>

    <fieldset v-if="art !== 'verdopplung'" class="optionen">
      <legend>{{ art === "lesen" ? "Die Temperatur der Erde" : "Was passiert?" }}</legend>
      <label v-for="o in task.optionen" :key="o.id" class="option">
        <input
          type="radio"
          name="bilanz"
          :value="o.id"
          :checked="option === o.id"
          :disabled="checked"
          @change="waehle(o.id)"
        />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <label v-else class="zahl">
      <span>Deine Antwort in K (mit Vorzeichen)</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" :disabled="checked" @input="eingabe" />
    </label>

    <Strahlungsbilanz
      v-if="art === 'albedo'"
      name="Die Erde ohne Lufthülle."
      :luft="false"
      :albedo="albedoAnzeige"
      ohne-werte
    />
    <Strahlungsbilanz
      v-else-if="art === 'verdopplung'"
      name="Die Erde mit Lufthülle."
      :luft="true"
      :ppm="ppmAnzeige"
      ohne-werte
    />
    <p v-if="richtig && art !== 'lesen'" class="rand">
      Das Thermometer zeigt die Temperatur der Erde, die sich in {{ zahl(6, 0) }} Runden zu je 2 s dem neuen
      Gleichgewicht nähert.
    </p>
  </div>
</template>

<style scoped>
.bilanz-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.zeichnung {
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
.boden {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 1.5;
}
.pfeil {
  stroke: currentColor;
}
.pfeilkopf {
  fill: currentColor;
}
.leer {
  fill: var(--page-surface);
  stroke: currentColor;
  stroke-width: 2;
}
.achse {
  stroke: currentColor;
  stroke-width: 1.5;
}
.strich {
  stroke: currentColor;
  stroke-width: 1;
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
  flex: none;
}
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 16rem;
}
.zahl input {
  min-height: 2.75rem;
}
.rand {
  margin: 0;
  font-size: 0.85rem;
  color: var(--page-muted);
}
</style>
