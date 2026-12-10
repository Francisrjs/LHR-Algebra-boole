import { describe, expect, it } from "vitest";
import { bodeExercises } from "./bode";
import { blockReductions, blockExercises, type Diagram } from "./blocks";
import { laplaceExercises } from "./laplace";
import { guidedLocusExercises, locusExercises, routhCells, routhExercise } from "./locus";
import { manualValue } from "../bodeManual";
import { accepts, display, examStep, start, submit } from "./session";
import { equivalent, scalar } from "./expressions";
import type { Exercise } from "./exercise";

const all: Exercise[] = [
  ...bodeExercises,
  ...locusExercises,
  routhExercise,
  ...blockExercises,
  ...laplaceExercises,
];

describe("tutor", () => {
  it("preserves the original catalog and accepts the answers across its 54 exercises", () => {
    const originalIds = [["B", 6], ["L", 6], ["D", 15], ["E", 6]] as const;
    expect(all.filter((e) => !e.partial).map((e) => e.id).sort()).toEqual([
      "R1", ...originalIds.flatMap(([prefix, count]) =>
        Array.from({ length: count }, (_, i) => prefix + (i + 1))),
    ].sort());
    expect(new Set(all.map((e) => e.id)).size).toBe(54);
    expect(all).toHaveLength(54);
    for (const exercise of all) {
      expect(exercise.page).toBeTruthy();
      let attempt = start(exercise.id, "Intermedio");
      for (const step of exercise.steps) {
        expect(accepts(step, display(step.answer)), step.id).toBe(true);
        attempt = submit(attempt, exercise.steps, display(step.answer));
      }
      expect(attempt.complete, exercise.id).toBe(true);
    }
  });

  it("reveals B2 quiebres, reference points and slopes only when confirmed", () => {
    const b2 = bodeExercises[1];
    const layers = (concept: string) => b2.layers.mag
      .filter(([stage]) => b2.steps[stage]?.concept === concept)
      .map(([, layer]) => layer);
    expect(layers("Factores")).toEqual([]);
    expect(layers("Quiebre").map((layer) => layer.points[0][0])).toEqual([1, 10, 100]);
    expect(layers("Pendiente").map((layer) => layer.label)).toEqual([
      "Factor 1 · Cero simple · 20 dB/década",
      "Factor 2 · Polo doble · -40 dB/década",
      "Factor 3 · Cero simple · 20 dB/década",
      "Factor 4 · Polo doble · -40 dB/década",
    ]);
    expect(layers("Referencia de magnitud").filter((l) => l.style === "point")).toHaveLength(4);
    expect(layers("Magnitud individual").filter((l) => l.style === "point")).toHaveLength(4);
  });

  it("sums the seven guide frequencies in the complex-zero example", () => {
    const example = bodeExercises.find(e => e.id === "B6")!;
    const values = [0.01,0.1,1,10,100,1000,10000].map(w => manualValue(example.decomposition,w));
    expect(values.map(v => v.phase)).toEqual([-90,-90,-45,-45,-135,-225,-270]);
    expect(values.map(v => v.magnitude)).toEqual([60,40,20,20,0,-40,-100]);
  });

  it("handles units, decimal commas, equivalent expressions and unknown symbols", () => {
    const frequency = bodeExercises[0].steps.find(
      (s) => s.pick === "frequency",
    )!;
    expect(accepts(frequency, "100 rad/s")).toBe(true);
    expect(accepts(frequency, "15,91549 Hz")).toBe(true);
    expect(accepts(frequency, "100 dB")).toBe(false);
    expect(accepts(frequency, "−100")).toBe(false);
    expect(scalar("√(3)/2")).toBeCloseTo(Math.sqrt(3) / 2);
    expect(equivalent("e^(-t)*(100t)", "100t*exp(-t)")).toBe(true);
    expect(equivalent("5(1-exp(-t))^2", "5-10exp(-t)+5exp(-2t)")).toBe(true);
    expect(equivalent("1/(s^2+2s+1)", "1/(s+1)^2")).toBe(true);
    expect(equivalent("1/(s^2-2s+1)", "1/(s+1)^2")).toBe(false);
    expect(equivalent("globalThis.alert(1)", "1")).toBe(false);
  });

  it("keeps wrong attempts on the same step and defers exam corrections", () => {
    const steps = bodeExercises[0].steps;
    const practice = submit(start("B1", "Intermedio"), steps, "100");
    expect(practice.step).toBe(0);
    expect(practice.log[0].outcome).toBe("wrong");
    expect(submit(practice, steps, "10^5/(100*1000)").step).toBe(1);
    let exam = start("B1", "Examen");
    for (let i = 0; i < steps.length; i++) exam = submit(exam, steps, "100");
    expect(exam.log.every((entry) => entry.outcome === "exam")).toBe(true);
    expect(exam.complete).toBe(false);
    expect(submit(exam, steps, "100")).toBe(exam);
    const idx = steps.findIndex((s) => s.examPrompt);
    const derived = examStep(steps, idx, [
      { step: idx - 1, response: "10 rad/s", outcome: "exam" },
    ]);
    expect(accepts(derived, "−90°")).toBe(true);
  });

  it("uses the manual B1 anchors and exact finite crossings only where applicable", () => {
    const [b1, b2, b3, b4, b5] = bodeExercises;
    expect(manualValue(b1.decomposition, 0.01)).toMatchObject({
      magnitude: 40,
      slope: -20,
      phase: -90,
    });
    expect(manualValue(b1.decomposition, 100)).toMatchObject({
      magnitude: -40,
      slope: -40,
      phase: -135,
    });
    expect(manualValue(b1.decomposition, 1000)).toMatchObject({
      magnitude: -80,
      slope: -60,
      phase: -225,
    });
    const finite = (exercise: typeof b1, quantity: string) =>
      exercise.advancedSteps.filter((s) =>
        s.pick === "frequency" && s.prompt.includes("encuentro exacto con " + quantity),
      );
    expect(finite(b1, "−180°")[0].answer).toMatchObject({
      value: Math.sqrt(1e5),
    });
    expect(finite(b2, "0 dB")).toHaveLength(2);
    expect(finite(b2, "−180°")).toHaveLength(0);
    expect(finite(b3, "−180°")).toHaveLength(0);
    expect(finite(b4, "−180°")).toHaveLength(1);
    expect(manualValue(b4.decomposition, 0.01).phase).toBe(-270);
    expect(finite(b5, "0 dB")).toHaveLength(2);
    expect(finite(b5, "−180°")).toHaveLength(0);
  });

  it("grades the guided LGR choices and aligns each Routh cell and crossing", () => {
    for (const ex of guidedLocusExercises) {
      expect(ex.steps.filter(s => s.concept === "Derivar D")).toHaveLength(1);
      for (const s of ex.steps) {
        expect(accepts(s,display(s.answer)),s.id).toBe(true);
        if (s.choices) expect(s.choices.filter(v => accepts(s,v)),s.id).toHaveLength(1);
      }
      for (const cell of routhCells(ex)) expect(ex.steps[cell.stage].answer).toBe(cell.label);
      for (const l of ex.layers.filter(l => l.kind === "crossing")) expect(ex.steps[l.stage].concept).toBe("Cruce imaginario");
    }
    expect(guidedLocusExercises.find(e=>e.id==="L5")!.steps.find(s=>s.concept==="Ganancia de ruptura")?.answer).toBe("0,6311");
  });

  it("keeps the L5 centroid, critical gain and crossing in different stages", () => {
    const l5 = locusExercises.find((e) => e.id === "L5")!;
    const center = l5.layers.find((l) => l.kind === "center")!;
    const cross = l5.layers.find((l) => l.kind === "crossing")!;
    const critical = l5.steps.findIndex(
      (s) => s.concept === "Ganancia crítica",
    );
    expect(center.values[0]).toBeCloseTo(-4 / 3);
    expect(l5.steps[critical].answer).toMatchObject({ value: 12 });
    expect(cross.values[0]).toBeCloseTo(Math.sqrt(3));
    expect(center.stage).toBeLessThan(critical);
    expect(critical).toBeLessThan(cross.stage);
  });

  it("checks each block equivalent against the diagram's own signal equations", () => {
    const vars = {
      s: 2.73,
      g1: 0.21,
      g2: 0.48,
      g3: 0.73,
      g4: 0.17,
      h: 0.34,
      h1: 0.33,
      h2: 0.52,
      k1: 0.26,
      k2: 0.59,
      k3: 0.37,
      k4: 0.43,
      g: 0.67,
      a: 0.11,
      b: 0.31,
      d: 0.2,
    };
    function value(expression: string) {
      return scalar(
        expression.toLowerCase().replace(/[a-z]\d*/g, (key) => {
          const sample = vars[key as keyof typeof vars];
          return sample === undefined ? key : "(" + sample + ")";
        }),
      );
    }
    for (const exercise of blockExercises) {
      const reduction = blockReductions[exercise.id];
      for (const {diagram, stage} of (reduction?.transformed ?? exercise.transformed ?? [])) {
        const input = diagram.nodes[0][0];
        const output = diagram.nodes.some(([id]) => id === "Y") ? "Y" : "C";
        expect(solve(diagram,input,output,value), exercise.id+" paso "+stage)
          .toBeCloseTo(solve(exercise.diagram,input,output,value),8);
      }
      for (const step of reduction?.steps ?? []) expect(accepts(step,display(step.answer)),step.id).toBe(true);
      for (const step of exercise.steps.filter(
        (s) => s.concept === "Equivalente",
      )) {
        const match = step.prompt.match(/([CY])\/([RDNU])/)!;
        const actual = solve(exercise.diagram, match[2], match[1], value);
        expect(actual, step.id).toBeCloseTo(value(step.answer as string), 9);
      }
    }
    const d15 = blockExercises.find((e) => e.id === "D15")!;
    const invalid = {
      ...d15.diagram,
      edges: d15.diagram.edges.map((e) =>
        e[0] === ".x" && e[1] === "H1"
          ? (["C", e[1], e[2], e[3]] as typeof e)
          : e,
      ),
    };
    expect(solve(invalid, "R", "C", value)).not.toBeCloseTo(
      value(d15.steps.at(-1)!.answer as string),
      6,
    );
    const d10 = blockExercises.find((e) => e.id === "D10")!;
    const wrongSign = {
      ...d10.diagram,
      edges: d10.diagram.edges.map((e) =>
        e[0] === ".c" && e[1] === "Σ1"
          ? ([e[0], e[1], "+", e[3]] as typeof e)
          : e,
      ),
    };
    expect(solve(wrongSign, "R", "C", value)).not.toBeCloseTo(
      value(d10.steps.at(-1)!.answer as string),
      6,
    );
  });

  it("detects a sign change and a wrong takeoff in partial block diagrams", () => {
    const at = (expression: string) => scalar(expression.replace(/s/g, "(2.73)"));
    const p12 = blockExercises.find((e) => e.id === "P1.2")!.diagram;
    const p15 = blockExercises.find((e) => e.id === "P1.5")!.diagram;
    const reversed: Diagram = { ...p12, edges: p12.edges.map(([from, to, sign, via]) =>
      [from, to, from === ".X" && to === "Σ2" ? "−" : sign, via]) };
    const moved: Diagram = { ...p15, edges: p15.edges.map(([from, to, sign, via]) =>
      [from === ".Y" && to === "Σ3" ? ".X" : from, to, sign, via]) };
    for (const [original, invalid] of [[p12, reversed], [p15, moved]]) {
      expect(solve(invalid, "R", "C", at)).not.toBeCloseTo(solve(original, "R", "C", at), 5);
    }
  });

  it("checks both stationary errors with the comparator convention", () => {
    const p25 = laplaceExercises.find((e) => e.id === "P2.5")!;
    const [tracking, comparator] = p25.steps.slice(-2);
    expect(accepts(tracking, "-2")).toBe(true);
    expect(accepts(tracking, "2")).toBe(false);
    expect(accepts(comparator, "+2")).toBe(true);
    expect(accepts(comparator, "1,2")).toBe(false);
  });

  it("keeps exact questions beyond the required graph and dry-runs both routes", () => {
    for (const exercise of bodeExercises) {
      expect(exercise.steps.some((step) => step.concept === "Modelo exacto")).toBe(false);
      expect(exercise.advancedSteps[0].concept).toBe("Modelo exacto");
      expect(exercise.stages).toHaveLength(exercise.steps.length + exercise.advancedSteps.length);
      const steps = [...exercise.steps, ...exercise.advancedSteps];
      let attempt = start(exercise.id, "Intermedio");
      for (const step of steps) {
        expect(accepts(step, display(step.answer)), step.id).toBe(true);
        attempt = submit(attempt, steps, display(step.answer));
      }
      expect(attempt.complete, exercise.id).toBe(true);
    }
    const p33 = bodeExercises.find((e) => e.id === "P3.3")!;
    for (const steps of [p33.steps, p33.advancedSteps]) {
      const directions = steps.filter((step) => step.concept === "Sentido del cruce");
      expect(directions.map((step) => step.answer)).toEqual(["Ascendente", "Descendente"]);
    }
    const p35 = bodeExercises.find((e) => e.id === "P3.5")!;
    const [magnitude, phase] = (["mag", "phase"] as const).map((axis) => {
      const curve = p35.layers[axis].find(([, layer]) => layer.style === "exact")![1];
      return curve.points.find(([omega]) => Math.abs(omega - 1) < 1e-12) ??
        curve.points.reduce((nearest, point) =>
          Math.abs(point[0] - 1) < Math.abs(nearest[0] - 1) ? point : nearest);
    });
    const [omega, mag] = magnitude;
    const gain = 10 * Math.hypot(1 - omega ** 2, omega) /
      (omega * Math.hypot(1, omega / 10) * Math.hypot(1, omega / 100) * Math.hypot(1, omega / 1000));
    expect(mag).toBeCloseTo(20 * Math.log10(gain), 9);
    const [w, angle] = phase;
    expect(angle).toBeCloseTo((Math.atan2(w, 1 - w ** 2) - Math.PI / 2 -
      Math.atan(w / 10) - Math.atan(w / 100) - Math.atan(w / 1000)) * 180 / Math.PI, 9);
  });

  it("checks interval endpoints, continuity and both margins across the audited Bode bank", () => {
    // Independent reference values from the polynomials and hand-built tables in docs/AUDITORIA_TUTOR_BODE.md.
    const references = [
      ["B1", [-20, -40, -60], [0, -45, -90, -45, 0], [90, 60], [89.37, 60.83]],
      ["B2", [20, -20, 0, -40], [0, -90, -45, -45, -90, 0], [-90, 0, 0], [-90.11, 11.02]],
      ["B3", [-20, 0, -40], [0, 45, -45, -90, 0], [90, 60], [94.59]],
      ["B4", [-60, -40, -20, 0], [0, 45, 90, 90, 45, 0], [-75, 60], [-76.38, 58.26]],
      ["B5", [40, 20, 0, -20], [0, -45, -90, -90, -45, 0], [-22.5, 90, 20], [-20.01, 90.64]],
      ["B6", [-20, 0, -20, -40, -60], [0, 45, 0, -90, -90, -45, 0], [45, 20], [54.91, 21.74]],
      ["P3.1", [0, -20, -40, -60], [0, -45, -90, -90, -45, 0], [45, 20], [54.90, 21.74]],
      ["P3.2", [-20, -40, -60], [0, -45, -90, -45, 0], [-31.45, -13.98], [-19.34, -13.56]],
      ["P3.3", [40, 20, -20, -40], [0, -45, -135, -135, -45, 0], [-22.5, 22.5, 20, 20], [-21.88, 21.88]],
      ["P3.4", [0, -20, -40, -60], [0, -45, -90, -135, -90, -45, 0], [-64.52, -35.34], [-62.87, -34.07]],
      ["P3.5", [-20, 20, 0, -20, -40], [0, 90, 45, -90, -90, -45, 0], [22.5, 20], [19.99]],
    ] as const;
    for (const [id, magnitudeSlopes, phaseSlopes, lineMargins, exactMargins] of references) {
      const exercise = bodeExercises.find((e) => e.id === id)!;
      for (const [axis, expected] of [["mag", magnitudeSlopes], ["phase", phaseSlopes]] as const) {
        const intervals = exercise.intervals.filter((row) => row.axis === axis);
        expect(intervals.map((row) => row.slope), id + axis).toEqual(expected);
        const final = exercise.layers[axis].find(([, layer]) => layer.style === "total")![1];
        expect(final.points).toHaveLength(intervals.length + 1);
        for (const [index, row] of intervals.entries()) {
          const [start, initial] = final.points[index];
          expect(start).toBe(row.start);
          expect(final.points[index + 1]).toEqual([row.end, row.value]);
          expect(initial + row.slope * Math.log10(row.end / start)).toBeCloseTo(row.value, 8);
          expect(exercise.layers[axis].find(([stage, layer]) =>
            stage === row.stage && ["partial", "total"].includes(layer.style))?.[1].points).toEqual(
            final.points.slice(0, index + 2),
          );
        }
      }
      for (const [steps, expected] of [[exercise.steps, lineMargins], [exercise.advancedSteps, exactMargins]] as const) {
        const margins = steps.filter((step) => step.concept === "Márgenes");
        expect(margins, id).toHaveLength(expected.length);
        margins.forEach((step, index) => {
          if (typeof step.answer === "string") throw new Error(step.id);
          expect(step.answer.value, step.id).toBeCloseTo(expected[index], 2);
        });
      }
    }
    const b6 = bodeExercises.find((e) => e.id === "B6")!;
    expect(b6.steps.filter((step) => step.concept === "Quiebre" && accepts(step, "1"))).toHaveLength(1);
    expect(b6.steps.filter((step) => step.concept === "Transición de fase" && accepts(step, "0.1"))).toHaveLength(1);
  });
});

function solve(
  diagram: Diagram,
  input: string,
  output: string,
  value: (expression: string) => number,
) {
  const index = new Map(diagram.nodes.map(([id], i) => [id, i]));
  const n = diagram.nodes.length;
  const matrix: number[][] = diagram.nodes.map(([id], i) =>
    Array.from({ length: n + 1 }, (_, j) =>
      j === i || (j === n && id === input) ? 1 : 0,
    ),
  );
  for (const [source, target, sign] of diagram.edges) {
    const i = index.get(target)!;
    const [id, , , label] = diagram.nodes[i];
    const gain =
      id.startsWith(".") || id.startsWith("Σ") || ["Y", "C"].includes(id)
        ? 1
        : value(label ?? id);
    matrix[i][index.get(source)!] -= gain * (sign === "−" ? -1 : 1);
  }
  for (let i = 0; i < n; i++) {
    const row = matrix.findIndex((r, j) => j >= i && Math.abs(r[i]) > 1e-10);
    [matrix[i], matrix[row]] = [matrix[row], matrix[i]];
    const divisor = matrix[i][i];
    matrix[i] = matrix[i].map((v) => v / divisor);
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const k = matrix[j][i];
      matrix[j] = matrix[j].map((v, c) => v - k * matrix[i][c]);
    }
  }
  return matrix[index.get(output)!][n];
}
