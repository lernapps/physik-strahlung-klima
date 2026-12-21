import { expect, test } from "vite-plus/test";
import {
  BAENDER,
  GERAETE,
  KIPP_AB,
  KIPP_AUF,
  PPM0,
  RUNDE_MS,
  SENSOREN,
  anteilLuft,
  bahn,
  bandVon,
  dauerBahn,
  energieFaktor,
  entzerren,
  erfasst,
  fluesse,
  gleichgewicht,
  kelvin,
  kugelBei,
  laenge,
  lage,
  lambdaMax,
  leistung,
  muldeNach,
  ruhelage,
  temperaturBei,
} from "./Strahlung.ts";

test("die Bänder schließen lückenlos aneinander und jedes Gerät liegt in einem Band", () => {
  for (let i = 1; i < BAENDER.length; i++) expect(BAENDER[i]!.von).toBe(BAENDER[i - 1]!.bis);
  for (const g of GERAETE) expect(bandVon(g.lambda).von).toBeLessThanOrEqual(g.lambda);
});

test("Längen werden mit der passenden Einheit geschrieben", () => {
  expect(laenge(9.4e-7)).toBe("940 nm");
  expect(laenge(9.4e-6)).toBe("9,4 µm");
  expect(laenge(0.12)).toBe("12 cm");
  expect(laenge(3)).toBe("3 m");
  expect(laenge(2e-11)).toBe("20 pm");
});

test("die Leiste ist logarithmisch: jede Zehnerpotenz gleich lang", () => {
  expect(lage(1e-12)).toBe(0);
  expect(lage(1e3)).toBe(1);
  expect(lage(1e-6) - lage(1e-9)).toBeCloseTo(lage(1e-3) - lage(1e-6), 10);
});

test("Sensoren und ihre Bänder stimmen überein", () => {
  // Für jedes Gerät: erfasst der Sensor es genau dann, wenn das Band des Geräts zu den Bändern des Sensors gehört
  for (const s of SENSOREN.filter((x) => x.id !== "antenne"))
    for (const g of GERAETE) {
      const imBand = s.baender.includes(bandVon(g.lambda).id);
      expect(erfasst(s, g.lambda), `${s.name} und ${g.name}`).toBe(imBand);
    }
});

test("die Handykamera zeigt die Fernbedienung, die Wärmebildkamera nicht", () => {
  const handy = SENSOREN.find((s) => s.id === "handykamera")!;
  const waerme = SENSOREN.find((s) => s.id === "waermebild")!;
  const fb = GERAETE.find((g) => g.id === "fernbedienung")!;
  const mensch = GERAETE.find((g) => g.id === "mensch")!;
  expect(erfasst(handy, fb.lambda)).toBe(true);
  expect(erfasst(waerme, fb.lambda)).toBe(false);
  expect(erfasst(waerme, mensch.lambda)).toBe(true);
  expect(erfasst(handy, mensch.lambda)).toBe(false);
});

test("halbe Wellenlänge, doppelte Energie", () => {
  expect(energieFaktor(4e-6, 2e-6)).toBe(2);
  expect(energieFaktor(1e-6, 1e-9)).toBeCloseTo(1000, 6);
});

test("Wärmestrahler: doppelte Temperatur in K gibt die 16-fache Leistung, die Sonne strahlt sichtbar", () => {
  expect(leistung(600) / leistung(300)).toBeCloseTo(16, 10);
  expect(leistung(kelvin(40)) / leistung(kelvin(20))).toBeLessThan(1.35);
  expect(lambdaMax(5800)).toBeGreaterThan(4.5e-7);
  expect(lambdaMax(5800)).toBeLessThan(5.5e-7);
  expect(lambdaMax(kelvin(37))).toBeGreaterThan(9e-6);
});

test("Strahlungsbilanz: ohne Luft −18 °C, mit Luft um 14 °C, 3 K je Verdopplung, im Gleichgewicht ist Aufnahme gleich Abgabe", () => {
  const ohne = gleichgewicht({ albedo: 0.3, luft: false, ppm: PPM0 });
  expect(ohne - 273.15).toBeGreaterThan(-19);
  expect(ohne - 273.15).toBeLessThan(-17);
  const vor = gleichgewicht({ albedo: 0.3, luft: true, ppm: PPM0 });
  expect(vor - 273.15).toBeGreaterThan(13);
  expect(vor - 273.15).toBeLessThan(15);
  const doppelt = gleichgewicht({ albedo: 0.3, luft: true, ppm: 2 * PPM0 });
  expect(doppelt - vor).toBeGreaterThan(2.7);
  expect(doppelt - vor).toBeLessThan(3.3);
  const vier = gleichgewicht({ albedo: 0.3, luft: true, ppm: 4 * PPM0 });
  expect(vier - vor).toBeGreaterThan(2 * (doppelt - vor) - 0.4);
  expect(vier - vor).toBeLessThan(2 * (doppelt - vor) + 0.4);
  const l = { albedo: 0.3, luft: true, ppm: 420 };
  const f = fluesse(l, gleichgewicht(l));
  expect(f.allAus).toBeCloseTo(f.aufgenommen, 6);
  expect(anteilLuft(420)).toBeGreaterThan(anteilLuft(280));
});

test("Echtzeit: die Erde braucht für die Hälfte des Wegs genau eine Runde von 2000 ms, nie weniger", () => {
  expect(RUNDE_MS).toBe(2000);
  expect(temperaturBei(280, 290, 0)).toBe(280);
  expect(temperaturBei(280, 290, 1999)).toBeLessThan(285);
  expect(temperaturBei(280, 290, 1999)).toBeCloseTo(285, 2);
  expect(temperaturBei(280, 290, RUNDE_MS)).toBeCloseTo(285, 10);
  expect(temperaturBei(280, 290, 6 * RUNDE_MS)).toBeCloseTo(290 - 10 / 64, 10);
});

test("Kipplandschaft: die Kugel kippt bei 8 nach rechts, bleibt dort beim Zurückstellen und kippt bei 2 zurück", () => {
  expect(muldeNach([5])).toBe("links");
  expect(muldeNach([7, 7.9])).toBe("links");
  expect(muldeNach([8])).toBe("rechts");
  expect(muldeNach([9, 5])).toBe("rechts");
  expect(muldeNach([9, 5, 3])).toBe("rechts");
  expect(muldeNach([9, 5, 2])).toBe("links");
  expect(muldeNach([3, 6, 7])).toBe("links");
  // die Rechnung stimmt mit der Regel überein
  for (const r of [3, 5, 7]) {
    expect(ruhelage("links", r)).toBeLessThan(0);
    expect(ruhelage("rechts", r)).toBeGreaterThan(0);
  }
  expect(bahn(-0.9, 9)[bahn(-0.9, 9).length - 1]).toBeGreaterThan(0.5);
  expect(bahn(1.1, 1)[bahn(1.1, 1).length - 1]).toBeLessThan(-0.5);
  expect(KIPP_AUF).toBe(8);
  expect(KIPP_AB).toBe(2);
});

test("Echtzeit: die Kugel rollt über die Zeit der Uhr, nicht schneller als die Bahn es zulässt", () => {
  const b = bahn(-0.9, 9.5);
  expect(kugelBei(b, 0)).toBe(-0.9);
  expect(kugelBei(b, 100)).toBe(b[Math.floor(100 / 5)]);
  expect(kugelBei(b, 1e9)).toBe(b[b.length - 1]);
  expect(dauerBahn(b)).toBeGreaterThan(1000);
});

test("entzerren hält den Abstand und die Reihenfolge ein", () => {
  const aus = entzerren([10, 12, 14, 200, 205], 20, 0, 300);
  for (let i = 1; i < aus.length; i++) expect(aus[i]! - aus[i - 1]!).toBeGreaterThanOrEqual(20);
  expect(aus.every((x) => x >= 0 && x <= 300)).toBe(true);
  const rand = entzerren([295, 298, 300], 20, 0, 300);
  expect(rand[2]).toBeLessThanOrEqual(300);
  expect(rand[0]! + 20).toBeLessThanOrEqual(rand[1]!);
});

test("Echtzeit: die Temperatur läuft in der Zeit der Uhr von der alten zur neuen und bleibt dann stehen", async () => {
  const { LAUF_MS, laufT, leistungText } = await import("./Strahlung.ts");
  expect(laufT(300, 600, 0)).toBe(300);
  expect(laufT(300, 600, LAUF_MS / 2)).toBe(450);
  expect(laufT(300, 600, LAUF_MS)).toBe(600);
  expect(laufT(300, 600, 10 * LAUF_MS)).toBe(600);
  expect(leistungText(524.2)).toBe("524");
  expect(leistungText(6.4e7)).toBe("6,4 · 10⁷");
});

test("paarPlaetze: die Wörter vorher und nachher überlappen sich nie und bleiben im Bild", async () => {
  const { paarPlaetze } = await import("./Strahlung.ts");
  const breite = 56;
  for (let xv = 20; xv <= 340; xv += 4)
    for (let xn = 20; xn <= 340; xn += 4) {
      const p = paarPlaetze(xv, xn, breite);
      if (p.vorher.reihe === p.nachher.reihe)
        expect(Math.abs(p.vorher.x - p.nachher.x) >= breite, `${xv} ${xn}`).toBe(true);
      for (const q of [p.vorher, p.nachher]) {
        expect(q.x - breite / 2).toBeGreaterThanOrEqual(4 - 1e-9);
        expect(q.x + breite / 2).toBeLessThanOrEqual(356 + 1e-9);
      }
    }
});
