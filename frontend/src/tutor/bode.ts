import { manualRows, manualValue } from "../bodeManual";
import type { BodeDecomposition } from "../types";
import type { Step } from "./session";
import type { Exercise } from "./exercise";
import { partial } from "./exercise";

const factorColors = [
  "#dab967",
  "#84c6ba",
  "#83abf1",
  "#d89ccb",
  "#e58a6b",
  "#bc9cff",
  "#ffcf88",
];
export type Layer = {
  label: string;
  color: string;
  factor?: string;
  style:
    | "factor"
    | "partial"
    | "total"
    | "exact"
    | "marker"
    | "frequency"
    | "slope"
    | "point";
  points: [number, number][];
};
export type BodeStage = {
  phase: "mag" | "phase";
  view: "aportes" | "suma";
  factor?: string;
  interval?: [number, number];
  context?: string;
  reading?: boolean;
};
export type BodeExercise = Exercise & {
  page: number | string;
  formula: string;
  range: [number, number];
  phaseRange: [number, number];
  decomposition: BodeDecomposition;
  steps: Step[];
  advancedSteps: Step[];
  stages: BodeStage[];
  layers: { mag: [number, Layer][]; phase: [number, Layer][] };
  identified: { stage: number; label: string; color: string }[];
  intervals: {
    axis: "mag" | "phase";
    stage: number;
    start: number;
    end: number;
    slope: number;
    value: number;
  }[];
};

type Factor = [frequency: number, signedMultiplicity: number, order?: 2];
type Model = {
  id: string;
  page: number | string;
  formula: string;
  gain: number;
  factors: Factor[];
  range: [number, number];
  exactGainCrossings?: number[];
  exactPhaseCrossings?: number[];
  interpretation: string;
  stability?: "Estable" | "Inestable";
  partial?: Exercise["partial"];
};
const models: Model[] = [
  {
    id: "B1",
    page: 33,
    formula: "10⁵ / [s(s + 100)(s + 1000)]",
    gain: 1,
    factors: [
      [0, -1],
      [100, -1],
      [1000, -1],
    ],
    range: [0.01, 10000],
    exactGainCrossings: [0.999949509],
    exactPhaseCrossings: [Math.sqrt(100000)],
    stability: "Estable",
    interpretation:
      "Con realimentación unitaria negativa el cierre es estable. Ambos márgenes son positivos. La fase total es −135° a 100 rad/s y −225° a 1000 rad/s. La recta encuentra −180° a √(100·1000) rad/s, donde la magnitud vale −60 dB.",
  },
  {
    id: "B2",
    page: 34,
    formula: "10⁶s(s + 10) / [(s + 1)²(s + 100)²]",
    gain: 1000,
    factors: [
      [0, 1],
      [1, -2],
      [10, 1],
      [100, -2],
    ],
    range: [0.0001, 10000],
    exactGainCrossings: [0.001000000995, 995.012307],
    exactPhaseCrossings: [],
    stability: "Estable",
    interpretation:
      "Las rectas dan márgenes nulos en el cruce descendente. La fase exacta se acerca a −180° desde arriba. El cruce ascendente tiene MF ≈ −90,11° y el descendente ≈ 11,02°. El cierre unitario negativo tiene cuatro polos con parte real negativa.",
  },
  {
    id: "B3",
    page: 35,
    formula: "10(s + 1) / [s(s + 10)²]",
    gain: 0.1,
    factors: [
      [0, -1],
      [1, 1],
      [10, -2],
    ],
    range: [0.01, 1000],
    exactGainCrossings: [0.10049353],
    exactPhaseCrossings: [],
    stability: "Estable",
    interpretation:
      "La recta llega a −180° a 100 rad/s. La fase exacta se acerca a ese ángulo sin alcanzarlo a frecuencia finita, de modo que el MG exacto es infinito. El polinomio del cierre unitario negativo es s³+20s²+110s+10.",
  },
  {
    id: "B4",
    page: 36,
    formula: "10⁻⁵(s + 10)(s + 100)(s + 1000) / s³",
    gain: 10,
    factors: [
      [0, -3],
      [10, 1],
      [100, 1],
      [1000, 1],
    ],
    range: [0.01, 10000],
    exactGainCrossings: [2.171210958],
    exactPhaseCrossings: [30.01501126],
    stability: "Inestable",
    interpretation:
      "Se conserva la rama desde −270°. El margen de fase es negativo. El cierre unitario negativo tiene dos polos en el semiplano derecho.",
  },
  {
    id: "B5",
    page: 37,
    formula: "10⁵s² / [(s + 10)(s + 100)(s + 1000)]",
    gain: 0.1,
    factors: [
      [0, 2],
      [10, -1],
      [100, -1],
      [1000, -1],
    ],
    range: [0.01, 1000000],
    exactGainCrossings: [3.24320115, 99994.94937],
    exactPhaseCrossings: [],
    stability: "Estable",
    interpretation:
      "El primer cruce de 0 dB es ascendente y el segundo descendente. La fase exacta va de +180° hacia −90° y se conserva esa rama en el gráfico. El primer MF firmado es ≈ −20,01° (distancia de ≈ 20° a +180°, reportada sin signo en el apunte). El segundo es ≈ 90,64°. El cierre unitario negativo tiene tres polos con parte real negativa.",
  },
  {
    id: "B6",
    page: "Ejemplo por contribuciones",
    formula: "10⁷(s²+s+1) / [s(s+1)(s+10)(s+100)(s+1000)]",
    gain: 10,
    factors: [
      [0, -1],
      [1, -1],
      [1, 1, 2],
      [10, -1],
      [100, -1],
      [1000, -1],
    ],
    range: [0.01, 100000],
    exactGainCrossings: [77.97108038],
    exactPhaseCrossings: [333.16661016],
    stability: "Estable",
    interpretation: "El polo y el par de ceros que quiebran en 1 rad/s dejan una pendiente total de 0 dB/década hasta 10 rad/s. El cierre negativo unitario tiene sus cinco polos en el semiplano izquierdo.",
  },
  {
    id: "P3.1", page: 4, partial: partial("Tres polos simples"),
    formula: "10⁴ / [(s+1)(s+10)(s+100)]",
    gain: 10, factors: [[1, -1], [10, -1], [100, -1]], range: [0.01, 10000],
    exactGainCrossings: [7.798], exactPhaseCrossings: [Math.sqrt(1110)],
    stability: "Estable",
    interpretation: "D+N = s³+111s²+1110s+11000 tiene sus tres polos en el semiplano izquierdo.",
  },
  {
    id: "P3.2", page: 4, partial: partial("Integrador y dos polos"),
    formula: "2000 / [s(s+1)(s+20)]",
    gain: 100, factors: [[0, -1], [1, -1], [20, -1]], range: [0.01, 1000],
    exactGainCrossings: [9.480], exactPhaseCrossings: [Math.sqrt(20)],
    stability: "Inestable",
    interpretation: "La primera columna de Routh de s³+21s²+20s+2000 tiene dos cambios de signo.",
  },
  {
    id: "P3.3", page: 4, partial: partial("Dos cruces de magnitud"),
    formula: "10⁵s² / [(s+1)(s+10)²(s+100)]",
    gain: 10, factors: [[0, 2], [1, -1], [10, -2], [100, -1]], range: [0.01, 10000],
    exactGainCrossings: [0.32441, 308.252], exactPhaseCrossings: [],
    stability: "Estable",
    interpretation: "Hay un cruce ascendente con MF negativo y uno descendente con MF positivo. Los cuatro polos de D+N tienen parte real negativa.",
  },
  {
    id: "P3.4", page: 4, partial: partial("Polos cercanos"),
    formula: "20000 / [(s+1)(s+2)(s+10)]",
    gain: 1000, factors: [[1, -1], [2, -1], [10, -1]], range: [0.01, 1000],
    exactGainCrossings: [26.518], exactPhaseCrossings: [Math.sqrt(32)],
    stability: "Inestable",
    interpretation: "En s³+13s²+32s+20020 se cumple 13·32 < 20020. Routh da dos polos en el semiplano derecho.",
  },
  {
    id: "P3.5", page: 5, partial: partial("Ceros complejos"),
    formula: "10⁷(s²+s+1) / [s(s+10)(s+100)(s+1000)]",
    gain: 10, factors: [[0, -1], [1, 1, 2], [10, -1], [100, -1], [1000, -1]],
    range: [0.01, 100000], exactGainCrossings: [3083.373], exactPhaseCrossings: [],
    stability: "Estable",
    interpretation: "El par de ceros aporta 0 dB y +90° a 1 rad/s. D+N tiene cuatro polos con parte real negativa.",
  },
];

const phaseMargin = (phase: number) =>
  ((((phase + 360) % 360) + 360) % 360) - 180;

function exactValue(model: Model, omega: number) {
  let magnitude = 20 * Math.log10(model.gain);
  let phase = 0;
  for (const [frequency, multiplicity, order] of model.factors) {
    if (order === 2) {
      const ratio = omega / frequency;
      const re = 1 - ratio ** 2;
      const im = ratio; // 2ζω/ωn, con ζ = 0,5 para s²+s+1.
      magnitude += multiplicity * 20 * Math.log10(Math.hypot(re, im));
      phase += multiplicity * Math.atan2(im, re) * 180 / Math.PI;
      continue;
    }
    magnitude += frequency
      ? multiplicity * 10 * Math.log10(1 + (omega / frequency) ** 2)
      : multiplicity * 20 * Math.log10(omega);
    phase +=
      multiplicity *
      (frequency ? (Math.atan(omega / frequency) * 180) / Math.PI : 90);
  }
  return { magnitude, phase };
}

function contacts(points: Layer["points"], level: number) {
  const result: { start: number; end: number; level: number }[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [left, a] = points[i];
    const [right, b] = points[i + 1];
    const previous = result.at(-1);
    if (a === level && b === level) {
      if (previous?.end === left) previous.end = right;
      else result.push({ start: left, end: right, level });
    } else if ((a - level) * (b - level) <= 0) {
      const w = a === level ? left : b === level ? right
        : left * (right / left) ** ((level - a) / (b - a));
      if (previous?.end !== w) result.push({ start: w, end: w, level });
    }
  }
  return result;
}

function refineCrossing(model: Model, near: number, axis: "magnitude" | "phase", level: number) {
  let left = near * 0.99;
  let right = near * 1.01;
  const difference = (omega: number) => exactValue(model, omega)[axis] - level;
  const ascending = difference(left) < 0;
  for (let i = 0; i < 48; i++) {
    const middle = (left + right) / 2;
    if ((difference(middle) < 0) === ascending) left = middle;
    else right = middle;
  }
  return (left + right) / 2;
}

function build(model: Model): BodeExercise {
  const { id, page, formula, range, gain } = model;
  const factors = model.factors.map(
    ([frequency, multiplicity, order = 1], i) => ({
      id: String(i),
      label: frequency ? `ωb = ${frequency} rad/s` : "Origen",
      latex: "",
      frequency,
      multiplicity: Math.abs(multiplicity),
      kind: multiplicity > 0 ? ("zero" as const) : ("pole" as const),
      order,
      slope: 20 * multiplicity * order,
      phaseFinal: 90 * multiplicity * order,
      phaseAvailable: true,
      transition: frequency
        ? ([frequency / 10, frequency * 10] as [number, number])
        : null,
      magnitude: [],
      phase: [],
      marker: null,
      markerPhase: null,
      root:
        order === 2
          ? { re: -0.5, im: Math.sqrt(3) / 2 }
          : { re: -frequency, im: 0 },
    }),
  );
  const decomposition = {
    gain,
    gainDb: 20 * Math.log10(gain),
    gainPhase: 0,
    factors,
    segments: [],
    warning: "",
  } satisfies BodeDecomposition;
  const rows = manualRows(decomposition, range);
  const layers: BodeExercise["layers"] = { mag: [], phase: [] };
  const identified: BodeExercise["identified"] = [];
  const intervals: BodeExercise["intervals"] = [];
  const steps: Step[] = [];
  const stages: BodeStage[] = [];
  let view: BodeStage["view"] = "aportes";
  let axis: BodeStage["phase"] = "mag";
  const add = (
    concept: string,
    prompt: string,
    answer: Step["answer"],
    hint: string,
    explanation: string,
    extra: Partial<Step> = {},
    graphic: Partial<BodeStage> = {},
  ) => {
    const stage = steps.length;
    stages.push({ phase: axis, view, ...graphic });
    steps.push({ id: `${id}.${stage + 1}`, concept, prompt, answer, hint, explanation, ...extra });
    return stage;
  };
  const line = (
    axis: keyof typeof layers,
    stage: number,
    label: string,
    color: string,
    style: Layer["style"],
    points: Layer["points"],
    factor?: string,
  ) => layers[axis].push([stage, { label, color, style, points, factor }]);
  const number = (value: number, unit = "", tolerance?: number) => ({ value, unit, tolerance });
  const frequency = (value: number) => ({ value, unit: "rad/s", tolerance: 0.025, logarithmic: true });
  const [lo, hi] = range;
  const transitions = factors.flatMap((f) => f.transition ?? []);
  const lastTransition = Math.max(...transitions);
  // Allow the final horizontal phase segment to be drawn after the last transition.
  const phaseHi = lastTransition < hi ? hi : lastTransition * 10;
  const unique = (frequencies: number[], high = hi) =>
    [...new Set([lo, ...frequencies.filter((w) => lo < w && w < high), high])].sort((a, b) => a - b);
  const at = (omega: number) => manualValue(decomposition, omega);
  const magnitudeBreaks = unique(factors.map((f) => f.frequency));
  const phaseBreaks = unique(transitions, phaseHi);
  const magPoints: Layer["points"] = magnitudeBreaks.map((w) => [w, at(w).magnitude!]);
  const phasePoints: Layer["points"] = phaseBreaks.map((w) => [w, at(w).phase!]);
  const describe = (f: typeof factors[number]) =>
    f.order === 2
      ? "Par de ceros complejos"
      : `${f.kind === "pole" ? "Polo" : "Cero"} ${["", "simple", "doble", "triple"][f.multiplicity]}`;
  const labelFor = (i: number) => `Factor ${i + 1} · ${describe(factors[i])}`;
  const confirmedBreaks = new Set<number>();
  const gainId = "gain";
  const normalized = add(
    "Normalización",
    "Extraé la constante de cada binomio. ¿Cuál es la ganancia normalizada?",
    number(gain),
    "Usá s + a = a(1 + s/a). Las constantes del denominador dividen.",
    `La ganancia normalizada es K = ${gain}. Conservá los factores en s para calcular los aportes.`,
    {},
    { factor: gainId, context: "Ganancia K" },
  );
  identified.push({ stage: normalized, label: `Ganancia K = ${gain}`, color: factorColors[0] });
  const gainMag = add(
    "Ganancia",
    "¿Cuánto aporta la ganancia normalizada a la magnitud?",
    number(decomposition.gainDb, "dB"),
    "Calculá 20 log₁₀(K).",
    "Una ganancia constante fija una recta horizontal.",
    {},
    { factor: gainId, context: "Ganancia K" },
  );
  line("mag", gainMag, `Ganancia · ${decomposition.gainDb} dB`, factorColors[0],
    "factor", [[lo, decomposition.gainDb], [hi, decomposition.gainDb]], gainId);
  line("mag", gainMag, "Ganancia · punto de referencia", factorColors[0],
    "point", [[1, decomposition.gainDb]], gainId);

  factors.forEach((f, i) => {
    const color = factorColors[i + 1];
    const label = labelFor(i);
    const active = { factor: f.id, context: `Factor ${i + 1}` };
    const identity = add(
      "Factores",
      `Identificá el factor ${f.order === 2 ? "s²+s+1" : f.frequency ? `asociado a s = −${f.frequency}` : "en el origen"}.`,
      describe(f),
      "El numerador aporta ceros y el denominador aporta polos. Contá las repeticiones.",
      `${label}.`,
      { choices: ["Polo simple", "Polo doble", "Polo triple", "Cero simple", "Cero doble", "Cero triple",
        ...(f.order === 2 ? ["Par de ceros complejos"] : [])] },
      active,
    );
    identified.push({ stage: identity, label, color });

    const anchor = f.frequency || 1;
    if (f.frequency && !confirmedBreaks.has(f.frequency)) {
      confirmedBreaks.add(f.frequency);
      const stage = add(
        "Quiebre",
        `¿A qué frecuencia quiebra el factor ${i + 1}?`,
        frequency(f.frequency),
        f.order === 2 ? "Buscá ωn en la forma normalizada del cuadrático." : "Buscá a en 1 + s/a.",
        "El quiebre será la referencia para magnitud y el centro de la transición de fase.",
        { pick: "frequency" },
        active,
      );
      line("mag", stage, `${label} · quiebre`, color, "frequency", [[f.frequency, 0]], f.id);
    }
    const known = { ...active, context: `${label} · ${f.frequency ? `quiebre en ${anchor} rad/s` : "en el origen"}` };
    const slope = add(
      "Pendiente",
      `¿Qué pendiente aporta el factor ${i + 1} ${f.frequency ? "después del quiebre" : "en toda la banda"}?`,
      number(f.slope, "dB/década"),
      "Cada cero suma 20 y cada polo resta 20 dB/década.",
      `Pendiente individual confirmada de ${f.slope} dB/década.`,
      {},
      known,
    );
    line("mag", slope, `${label} · ${f.slope} dB/década`, color, "slope", [], f.id);

    const reference = add(
      "Referencia de magnitud",
      `¿Cuánto aporta el factor ${i + 1} en su referencia de ${anchor} rad/s?`,
      number(at(anchor).magnitudes[i], "dB"),
      f.frequency ? "La asíntota horizontal llega al quiebre." : "Evaluá la contribución en log₁₀(1).",
      "Este punto ancla el trazado del factor.",
      {},
      known,
    );
    line("mag", reference, `${label} · referencia`, color, "point", [[anchor, at(anchor).magnitudes[i]]], f.id);
    if (f.frequency) line("mag", reference, label, color, "factor", [[lo, 0], [anchor, 0]], f.id);

    const next = anchor * 10;
    const magnitude = add(
      "Magnitud individual",
      `¿Cuánto aporta el factor ${i + 1} en ${next} rad/s, una década después de su referencia?`,
      number(at(next).magnitudes[i], "dB"),
      "Sumá una vez la pendiente al nivel de referencia.",
      "Con el segundo punto queda definida la recta inclinada.",
      {},
      known,
    );
    line("mag", magnitude, `${label} · ${at(next).magnitudes[i]} dB a ${next} rad/s`,
      color, "point", [[next, at(next).magnitudes[i]]], f.id);
    const trace = f.frequency ? [lo, anchor, hi] : [lo, hi];
    line("mag", magnitude, label, color, "factor", trace.map((w) => [w, at(w).magnitudes[i]]), f.id);
  });

  function buildSum(sumAxis: "mag" | "phase", points: Layer["points"]) {
    axis = sumAxis;
    view = "suma";
    const isMag = axis === "mag";
    const name = isMag ? "magnitud" : "fase";
    const unit = isMag ? "dB" : "°";
    const initial = add(
      isMag ? "Magnitud inicial" : "Fase inicial total",
      `Calculá la ${name} total inicial en ${lo} rad/s.`,
      number(points[0][1], unit),
      "Sumá los aportes individuales a esa frecuencia.",
      "Este punto ancla el primer tramo de la suma.",
    );
    line(axis, initial, `Inicio de ${name}`, "#ff394b", "partial", points.slice(0, 1));
    points.slice(1).forEach(([end, value], i) => {
      const [start, previous] = points[i];
      const slope = isMag
        ? at(start).slope
        : factors.reduce((total, f) => f.transition && f.transition[0] <= start && start < f.transition[1]
          ? total + f.phaseFinal / 2 : total, 0);
      const active: Partial<BodeStage> = { interval: [start, end] };
      const slopeStage = add(
        isMag ? "Pendiente total de magnitud" : "Pendiente total de fase",
        `Calculá la pendiente total de ${name} entre ${start} y ${end} rad/s.`,
        number(slope, `${unit}/década`),
        isMag ? "Sumá las pendientes de todos los factores activos, incluidos los que comparten quiebre."
          : "Sumá las pendientes de las transiciones activas en este tramo.",
        `Pendiente total confirmada de ${slope} ${unit}/década.`,
        {},
        active,
      );
      line(axis, slopeStage, `Tramo ${start}–${end} rad/s · ${slope} ${unit}/década`, "#ff394b", "slope", []);
      const stage = add(
        isMag ? "Continuidad de magnitud" : "Continuidad de fase",
        `¿Qué ${name} total alcanzás en ${end} rad/s al terminar este tramo?`,
        number(value, unit, 0.05),
        "Sumá al valor confirmado al comienzo del tramo la pendiente por log₁₀(ωfinal/ωinicial).",
        `La recta une el punto inicial de ${previous} ${unit} con ${Number(value.toFixed(2))} ${unit}.`,
        {},
        active,
      );
      intervals.push({ axis: sumAxis, stage, start, end, slope, value });
      const final = i === points.length - 2;
      line(axis, stage, `${isMag ? "Magnitud" : "Fase"} ${final ? "total" : "parcial"}`, "#ff394b",
        final ? "total" : "partial", points.slice(0, i + 2));
    });
  }
  buildSum("mag", magPoints);

  axis = "phase";
  view = "aportes";
  const gainPhase = add(
    "Fase de ganancia",
    "¿Qué ángulo aporta la ganancia positiva?",
    number(decomposition.gainPhase, "°"),
    "Una constante real positiva queda sobre el eje real positivo.",
    "La ganancia fija un aporte de fase constante.",
    {},
    { factor: gainId, context: "Ganancia K" },
  );
  line("phase", gainPhase, "Ganancia", factorColors[0], "factor", [[lo, 0], [phaseHi, 0]], gainId);
  line("phase", gainPhase, "Ganancia · punto de referencia", factorColors[0], "point", [[lo, 0]], gainId);

  const confirmedTransitions = new Set<number>();
  factors.forEach((f, i) => {
    const color = factorColors[i + 1];
    const label = labelFor(i);
    const context = { factor: f.id, context: f.transition ? `${label} · centro en ${f.frequency} rad/s` : `${label} · en el origen` };
    const valueAt = (w: number) => at(w).phases[i]!;
    const point = (stage: number, w: number) =>
      line("phase", stage, `${label} · ${valueAt(w)}° a ${w} rad/s`, color, "point", [[w, valueAt(w)]], f.id);
    const trace = (stage: number, frequencies: number[]) =>
      line("phase", stage, label, color, "factor", frequencies.map((w) => [w, valueAt(w)]), f.id);
    if (!f.transition) {
      const origin = add(
        "Fase individual",
        `¿Qué fase constante aporta el factor ${i + 1} en el origen?`,
        number(valueAt(lo), "°"),
        "Cada integrador aporta −90° y cada cero en el origen aporta +90°.",
        "Este factor fija una recta horizontal de fase.",
        {},
        context,
      );
      point(origin, lo);
      trace(origin, [lo, phaseHi]);
      return;
    }

    const [first, last] = f.transition;
    const known = confirmedTransitions.has(f.frequency);
    const transition = (w: number, beginning: boolean) => {
      const stage = add(
        "Transición de fase",
        `¿En qué frecuencia ${beginning ? "empieza" : "termina"} la transición del factor ${i + 1}?`,
        frequency(w),
        beginning ? "Tomá una década por debajo del centro." : "Tomá una década por encima del centro.",
        beginning ? "Quedó ubicada la frecuencia inicial de transición." : "Quedó ubicada la frecuencia final de transición.",
        { pick: "frequency" },
        context,
      );
      line("phase", stage, `${label} · ${beginning ? "inicio" : "fin"} de transición`, color, "frequency", [[w, 0]], f.id);
    };
    if (!known) transition(first, true);
    const firstStage = add(
      "Fase inicial individual",
      `¿Qué ángulo tiene el factor ${i + 1} al empezar su transición, en ${first} rad/s?`,
      number(valueAt(first), "°"),
      "Leé el nivel de la asíntota de baja frecuencia del factor.",
      "Este ángulo fija el comienzo de la recta de transición.",
      {},
      context,
    );
    point(firstStage, first);
    trace(firstStage, [lo, first]);
    const slopeStage = add(
      "Pendiente de fase individual",
      `¿Qué pendiente tiene el factor ${i + 1} durante su transición?`,
      number(f.phaseFinal / 2, "°/década"),
      "Dividí el cambio total de ángulo por dos décadas.",
      `Pendiente individual confirmada de ${f.phaseFinal / 2} °/década.`,
      {},
      context,
    );
    line("phase", slopeStage, `${label} · ${f.phaseFinal / 2} °/década`, color, "slope", [], f.id);
    const center = add(
      "Fase en el centro",
      `¿Qué ángulo aporta el factor ${i + 1} en el centro, a ${f.frequency} rad/s?`,
      number(valueAt(f.frequency), "°"),
      "Avanzá una década desde el ángulo inicial con la pendiente confirmada.",
      "El punto central confirma la primera mitad de la recta de transición.",
      {},
      context,
    );
    point(center, f.frequency);
    trace(center, [lo, first, f.frequency]);
    if (!known) transition(last, false);
    const final = add(
      "Fase final individual",
      `¿Qué ángulo alcanza el factor ${i + 1} al terminar su transición, en ${last} rad/s?`,
      number(valueAt(last), "°"),
      "Avanzá otra década con la misma pendiente.",
      "Desde este punto la fase individual permanece constante.",
      {},
      context,
    );
    point(final, last);
    trace(final, [lo, first, f.frequency, last, phaseHi]);
    confirmedTransitions.add(f.frequency);
  });
  buildSum("phase", phasePoints);
  function margins(exact: boolean) {
    const method = exact ? "exacto" : "por rectas";
    const response = (w: number) => exact ? exactValue(model, w) : at(w);
    const exactContacts = (frequencies: number[], axis: "magnitude" | "phase", level: number) =>
      frequencies.map((seed) => {
        const w = model.partial ? refineCrossing(model, seed, axis, level) : seed;
        return { start: w, end: w, level };
      });
    const levels = [-180, 180]; // Las ramas continuas de este banco van de −270° a +180°.
    const gainContacts = exact
      ? exactContacts(model.exactGainCrossings ?? [], "magnitude", 0)
      : contacts(magPoints, 0);
    const phaseContacts = exact
      ? exactContacts(model.exactPhaseCrossings ?? [], "phase", -180)
      : levels.flatMap((level) => contacts(phasePoints, level)).sort((a, b) => a.start - b.start);
    for (const [side, events] of [["mag", gainContacts], ["phase", phaseContacts]] as const) {
      const isGain = side === "mag";
      const graphic = { phase: side, reading: true };
      if (!events.length) {
        add(
          "Cruces",
          `¿Cuántos encuentros ${method === "exacto" ? "exactos" : "por rectas"} hay con ${isGain ? "0 dB" : "±180°"} a frecuencia finita?`,
          "Ninguno",
          "Un límite al infinito no corresponde a una frecuencia finita.",
          isGain ? "No hay frecuencia de 0 dB para medir MF." : "Sin cruce de fase a frecuencia finita, el MG es infinito.",
          { choices: ["Ninguno", "Un encuentro", "Dos encuentros"] },
          graphic,
        );
      }
      events.forEach(({ start, end, level }, i) => {
        const target = isGain ? "0 dB" : `${level > 0 ? "+" : "−"}180°`;
        const ordinal = ["primer", "segundo", "tercer"][i];
        const plateau = start < end;
        const leading = plateau && start === lo;
        const trailing = plateau && end === (isGain ? hi : phaseHi);
        const w = leading ? end : start;
        const shortW = Number(w.toPrecision(5));
        const description = plateau ? `meseta en ${target}` : `${ordinal} encuentro ${method} con ${target}`;
        const stage = add(
          "Cruces",
          plateau
            ? `La recta de ${isGain ? "magnitud" : "fase"} coincide con ${target} en un tramo. ¿A qué frecuencia ${leading ? "termina" : "empieza"} esa meseta?`
            : `Ubicá el ${description}. Ingresá ω en rad/s.`,
          { ...frequency(w), tolerance: exact ? 0.005 : 0.045 },
          plateau ? "Buscá el borde de la meseta donde la recta deja de coincidir con el nivel o empieza a hacerlo."
            : `Buscá dónde el gráfico alcanza ${target}.`,
          plateau
            ? leading ? `La meseta se extiende desde frecuencias positivas arbitrariamente bajas hasta ${shortW} rad/s.`
              : trailing ? `La meseta comienza en ${shortW} rad/s y continúa al aumentar ω.`
                : `La meseta se extiende de ${shortW} a ${Number(end.toPrecision(5))} rad/s.`
            : "Esa frecuencia se puede trasladar al otro gráfico para leer el margen.",
          { pick: "frequency" },
          graphic,
        );
        const value = response(w);
        for (const targetAxis of ["mag", "phase"] as const) {
          line(targetAxis, stage, `${description} · ${shortW} rad/s`, "#fff", "marker",
            [[w, targetAxis === "mag" ? value.magnitude! : value.phase!]]);
        }
        add(
          "Lectura de márgenes",
          `Leé o calculá la ${isGain ? "fase" : "magnitud"} ${exact ? "exacta" : "por rectas"} en ω ≈ ${shortW} rad/s.`,
          number(isGain ? value.phase! : value.magnitude!, isGain ? "°" : "dB", exact ? 0.15 : 2),
          "Usá la misma frecuencia en el otro gráfico.",
          "La lectura se hace sobre el eje vertical del segundo gráfico.",
          {
            examPrompt: `Leé o calculá la ${isGain ? "fase" : "magnitud"} ${exact ? "exacta" : "por rectas"} a la frecuencia que ingresaste en el paso anterior (${description}).`,
            gradeFromPrevious: (entered) => entered > 0
              ? isGain ? response(entered).phase! : response(entered).magnitude!
              : NaN,
          },
          { phase: isGain ? "phase" : "mag", reading: true },
        );
        const margin = isGain ? phaseMargin(value.phase!) : -value.magnitude!;
        add(
          "Márgenes",
          plateau
            ? `Calculá el ${isGain ? "MF" : "MG"} en el borde de la ${description}.`
            : `Calculá el ${isGain ? "MF firmado" : "MG"} para el ${description}.`,
          number(margin, isGain ? "°" : "dB", exact ? 0.15 : 2),
          isGain ? "Sumá 180° a la fase y expresá el resultado entre −180° y +180°."
            : "Cambiá el signo de la magnitud en el encuentro de fase.",
          plateau && !isGain
            ? `En este borde se obtiene el MG mínimo de la meseta, ${Number(margin.toFixed(2))} dB. A lo largo de la meseta el MG depende de la frecuencia. Contrastá este contacto con la curva exacta.`
            : `El margen corresponde al encuentro en ω ≈ ${shortW} rad/s.`,
          { gradeFromPrevious: isGain ? phaseMargin : (entered) => -entered },
          { phase: isGain ? "phase" : "mag", reading: true },
        );
        if (isGain && gainContacts.length > 1 && !plateau) {
          const ascending = response(w * 1.002).magnitude! > response(w / 1.002).magnitude!;
          add(
            "Sentido del cruce",
            `¿En qué sentido atraviesa 0 dB la magnitud en el ${description}?`,
            ascending ? "Ascendente" : "Descendente",
            "Compará la magnitud antes y después de la frecuencia de encuentro.",
            ascending ? "La magnitud pasa de negativa a positiva en dB." : "La magnitud pasa de positiva a negativa en dB.",
            { choices: ["Ascendente", "Descendente"] },
            graphic,
          );
        }
      });
    }
  }

  margins(false);
  const requiredCount = steps.length;
  const exactStage = add(
    "Modelo exacto",
    "¿En qué eje se evalúa la transferencia para construir el Bode exacto?",
    "Eje imaginario: s = jω",
    "La respuesta en frecuencia se obtiene evaluando la variable compleja a lo largo de un eje.",
    "Evaluá 20 log₁₀|L(jω)| y sumá los argumentos de sus factores.",
    { choices: ["Eje imaginario: s = jω", "Eje real: s = ω", "Solo en el origen: s = 0"] },
    { phase: "mag", reading: true },
  );
  const exactFrequencies = unique([
    ...rows.map(({ omega }) => omega),
    ...(model.exactGainCrossings ?? []),
    ...(model.exactPhaseCrossings ?? []),
    ...Array.from({ length: 321 }, (_, i) => lo * (phaseHi / lo) ** (i / 320)),
  ], phaseHi);
  const exactRows = exactFrequencies.map((w) => [w, exactValue(model, w)] as const);
  line("mag", exactStage, "Magnitud exacta", "#ff9c77", "exact",
    exactRows.filter(([w]) => w <= hi).map(([w, v]) => [w, v.magnitude]));
  line("phase", exactStage, "Fase exacta", "#ff9c77", "exact",
    exactRows.map(([w, v]) => [w, v.phase]));
  if (id === "P3.5") {
    add("Factor cuadrático", "¿Cuántos dB aporta solo s²+s+1 a ω = 1 rad/s?",
      number(0, "dB", 0.15), "Sustituí s = j en el numerador.", "El factor vale j y su módulo es 1.");
    add("Factor cuadrático de fase", "¿Cuál es su fase exacta a ω = 1 rad/s?",
      number(90, "°", 0.15), "Ubicá j en el plano complejo.", "El semieje imaginario positivo tiene argumento +90°.",
      {}, { phase: "phase" });
  }
  margins(true);
  add(
    "Interpretación",
    "¿Qué cambia al aumentar la ganancia positiva del lazo?",
    "La magnitud se desplaza en dB y la fase se mantiene",
    "El argumento de una constante positiva vale 0°.",
    "La diferencia de magnitud es 20 log₁₀ del factor aplicado.",
    {
      choices: [
        "La magnitud se desplaza en dB y la fase se mantiene",
        "Solo se desplaza la fase",
        "Ambas curvas se mantienen",
      ],
    },
  );
  if (model.stability) add(
    "Estabilidad",
    "Para el cierre con realimentación unitaria negativa, ¿qué estabilidad obtenés al analizar D+N?",
    model.stability,
    "Aplicá Routh al denominador del cierre y contá sus raíces en el semiplano derecho.",
    model.interpretation,
    { choices: ["Estable", "Inestable", "Marginal"] },
  );
  return {
    id,
    page,
    formula: (model.partial ? "L(s) = " : id === "B6" ? "GH(s) = " : "G(s) = ") + formula,
    partial: model.partial,
    range,
    phaseRange: [lo, phaseHi],
    decomposition,
    steps: steps.slice(0, requiredCount),
    advancedSteps: steps.slice(requiredCount),
    stages,
    layers,
    identified,
    intervals,
    topic: "Bode directo",
    prompt: "Construí los aportes y la suma por rectas de magnitud y fase. Usá esos gráficos para hallar MF y MG.",
    note: "Las rectas aproximan los márgenes. Pueden desplazar un cruce, generar mesetas artificiales o dar un margen nulo. El signo de un margen aislado no alcanza para verificar estabilidad con varios cruces.",
  };
}

export const bodeExercises = models.map(build);
