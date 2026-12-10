import { useId, useState, type MouseEvent } from "react";
import RouthMath from "../RouthMath";
import type { BodeExercise, BodeStage, Layer } from "./bode";

const width = 480;
const height = 270;
const left = 53;
const right = 465;
const top = 14;
const bottom = 220;

export default function BodeGraph({
  exercise,
  axis,
  progress,
  summing,
  active,
  onPick,
  picked,
}: {
  exercise: BodeExercise;
  axis: "mag" | "phase";
  progress: number;
  summing: boolean;
  active?: BodeStage;
  onPick?: (omega: number) => void;
  picked?: number;
}) {
  const clip = useId();
  const [lo, hi] = axis === "mag" ? exercise.range : exercise.phaseRange;
  const low = Math.log10(lo);
  const high = Math.log10(hi);
  const [view, setView] = useState<"aportes" | "suma">(summing ? "suma" : "aportes");
  const [showReference, setShowReference] = useState(true);
  const revealed = exercise.layers[axis].filter(([stage]) => stage < progress);
  const traces = new Map<string, Layer>();
  const factorSlopes = new Map<string, Layer>();
  for (const [, layer] of revealed) {
    if (layer.style === "factor" && layer.factor) traces.set(layer.factor, layer);
    if (layer.style === "slope" && layer.factor) factorSlopes.set(layer.factor, layer);
  }
  const contributionView = view === "aportes";
  const contributions = contributionView || showReference ? [...traces.values()] : [];
  const confirmedSum = revealed.filter(([, layer]) =>
    layer.style === "partial" || layer.style === "total").at(-1)?.[1];
  const sum = contributionView ? undefined : confirmedSum;
  const points = contributionView ? revealed.filter(([, layer]) => layer.style === "point") : [];
  const frequencies = contributionView ? revealed.filter(([, layer]) => layer.style === "frequency") : [];
  const activeInterval = !contributionView && active?.interval;
  const intervalSlope = activeInterval
    ? revealed.find(([stage, layer]) => stage === progress - 1 && layer.style === "slope")?.[1]
    : undefined;
  const legend = contributions.map((layer) => factorSlopes.get(layer.factor!) ?? layer);
  const pendingFactorSlope = active?.factor && !traces.has(active.factor)
    ? factorSlopes.get(active.factor)
    : undefined;
  if (pendingFactorSlope && contributionView) legend.push(pendingFactorSlope);
  if (intervalSlope) legend.unshift(intervalSlope);
  if (sum) legend.unshift(sum);
  const readings = contributionView ? [] : revealed
    .map(([, layer]) => layer)
    .filter((layer) => layer.style === "exact" || layer.style === "marker");
  const values = [
    0,
    ...(axis === "phase" ? [-180] : []),
    ...[...contributions, ...points.map(([, layer]) => layer), ...(sum ? [sum] : []), ...readings]
      .flatMap((layer) => layer.points.map(([, value]) => value)),
  ];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const tickSize = axis === "mag" ? 10 : 45;
  const tick = Math.max(tickSize, Math.ceil((max - min) / (7 * tickSize)) * tickSize);
  const yLow = Math.floor(min / tick) * tick - tick;
  const yHigh = Math.ceil(max / tick) * tick + tick;
  const x = (w: number) => left + ((Math.log10(w) - low) / (high - low)) * (right - left);
  const y = (value: number) => bottom - ((value - yLow) / (yHigh - yLow)) * (bottom - top);
  const yTicks = Array.from({ length: Math.round((yHigh - yLow) / tick) + 1 }, (_, i) => yLow + i * tick);
  const xTicks = Array.from({ length: Math.floor(high) - Math.ceil(low) + 1 }, (_, i) => Math.ceil(low) + i);
  const unit = axis === "mag" ? "dB" : "°";
  const name = axis === "mag" ? "Magnitud en dB" : "Fase en grados";
  const opacity = (factor?: string) => contributionView
    ? (active?.factor && active.factor !== factor ? 0.4 : 1)
    : 0.42;

  function pick(event: MouseEvent<SVGSVGElement>) {
    const scale = event.currentTarget.getScreenCTM();
    if (!onPick || !scale) return;
    const { x: pointer, y: vertical } = new DOMPoint(event.clientX, event.clientY).matrixTransform(scale.inverse());
    if (pointer < left || pointer > right || vertical < top || vertical > bottom) return;
    onPick(10 ** (low + ((pointer - left) / (right - left)) * (high - low)));
  }

  function trace(layer: Layer, strokeWidth: number, strokeOpacity = 1) {
    return (
      <polyline
        key={layer.label}
        data-bode-trace={layer.factor ?? layer.style}
        fill="none"
        stroke={layer.color}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
        strokeDasharray={layer.style === "exact" ? "5 3" : undefined}
        points={layer.points.map(([w, value]) => `${x(w)},${y(value)}`).join(" ")}
      >
        <title>{layer.label}</title>
      </polyline>
    );
  }

  function point(layer: Layer, stage: number) {
    const [[w, value]] = layer.points;
    const highlighted = !!active?.factor && active.factor === layer.factor;
    return (
      <circle key={stage + layer.label} data-bode-point={layer.factor ?? layer.style}
        cx={x(w)} cy={y(value)} r={highlighted ? 4 : 3} fill={layer.color} opacity={opacity(layer.factor)}>
        <title>{layer.label} · {w} rad/s · {Number(value.toFixed(2))} {unit}</title>
      </circle>
    );
  }

  // Keep every point, but suppress text whose bounding area would cover another label.
  const occupied: { x: number; y: number }[] = [];
  function sumPoint([w, value]: [number, number]) {
    const cx = x(w);
    const cy = y(value);
    const labelX = Math.max(left + 14, Math.min(right - 14, cx));
    const labelY = cy - 7 < top + 7 ? cy + 12 : cy - 7;
    const showLabel = !occupied.some((position) =>
      Math.abs(position.x - labelX) < 34 && Math.abs(position.y - labelY) < 11);
    if (showLabel) occupied.push({ x: labelX, y: labelY });
    const rounded = Number(value.toFixed(2));
    return (
      <g key={w} data-confirmed-frequency={w}>
        <circle cx={cx} cy={cy} r={3} fill="#ff394b">
          <title>{w} rad/s · {rounded} {unit}</title>
        </circle>
        {showLabel && (
          <text x={labelX} y={labelY} fill="#ff706e" textAnchor="middle" fontSize={9}
            stroke="#16272d" strokeWidth={3} paintOrder="stroke">{rounded}{axis === "phase" ? "°" : ""}</text>
        )}
      </g>
    );
  }

  return (
    <>
      {(summing || confirmedSum) && (
        <div className="tutor-actions" aria-label="Tipo de trazado">
          <button aria-keyshortcuts="Alt+3" aria-pressed={contributionView} onClick={() => setView("aportes")}>
            Aportes individuales
          </button>
          <button aria-keyshortcuts="Alt+4" aria-pressed={!contributionView} onClick={() => setView("suma")}>
            Suma por rectas
          </button>
        </div>
      )}
      {!contributionView && (
        <label className="tutor-bode-reference">
          <input type="checkbox" checked={showReference} onChange={(event) => setShowReference(event.target.checked)} />
          Mostrar aportes de referencia
        </label>
      )}
      {(active?.context || activeInterval) && (
        <p className="tutor-bode-active">
          {activeInterval ? `Tramo activo · ${activeInterval[0]} a ${activeInterval[1]} rad/s` : active?.context}
        </p>
      )}
      <div className="tutor-visual-scroll">
        <svg className={onPick ? "tutor-graph tutor-pick" : "tutor-graph"}
          role="img" aria-label={name} viewBox={`0 0 ${width} ${height}`} onClick={pick}>
          <defs>
            <clipPath id={clip}><rect x={left - 5} y={top - 4} width={right - left + 10} height={bottom - top + 8} /></clipPath>
          </defs>
          <rect x={left} y={top} width={right - left} height={bottom - top} fill="#16272d" stroke="#64777a" />
          {activeInterval && (
            <rect data-bode-active-interval x={x(activeInterval[0])} y={top}
              width={x(activeInterval[1]) - x(activeInterval[0])} height={bottom - top}
              fill="#ff394b" fillOpacity={0.14} />
          )}
          <g className="tutor-ticks">
            <text x={left + 4} y={top - 4}>{unit}</text>
            {yTicks.map((value) => (
              <g key={value}>
                <line x1={left} x2={right} y1={y(value)} y2={y(value)}
                  className={value === 0 || (axis === "phase" && Math.abs(value) === 180) ? "reference" : ""} />
                <text x={left - 8} y={y(value)} textAnchor="end" dominantBaseline="middle">
                  {value}{axis === "phase" ? "°" : ""}
                </text>
              </g>
            ))}
            {xTicks.map((exponent) => {
              const tickX = x(10 ** exponent);
              return (
                <g key={exponent}>
                  <line x1={tickX} x2={tickX} y1={top} y2={bottom} />
                  <foreignObject x={tickX - 19} y={bottom + 3} width={38} height={24}>
                    <div className="tutor-decade"><RouthMath latex={exponent === 0 ? "1" : `10^{${exponent}}`} /></div>
                  </foreignObject>
                </g>
              );
            })}
            <text x={right} y={height - 5} textAnchor="end">ω (rad/s)</text>
          </g>
          <g clipPath={`url(#${clip})`}>
            {contributions.map((layer) => trace(layer, active?.factor === layer.factor ? 2.6 : 1.7, opacity(layer.factor)))}
            {frequencies
              .filter(([, layer]) => layer.factor === active?.factor)
              .map(([stage, layer]) => {
                const cx = x(layer.points[0][0]);
                return <path key={stage} d={`M${cx - 4},${top}h8l-4,7z`} fill={layer.color}>
                  <title>{layer.label} · {layer.points[0][0]} rad/s</title>
                </path>;
              })}
            {points.map(([stage, layer]) => point(layer, stage))}
            {sum && trace(sum, 3.4)}
            {sum?.points.slice().reverse().map(sumPoint)}
            {readings.filter((layer) => layer.style === "exact").map((layer) => trace(layer, 1.7))}
            {readings.filter((layer) => layer.style === "marker").map((layer, i) => {
              const [[w, value]] = layer.points;
              return <circle key={i} cx={x(w)} cy={y(value)} r={3.5} fill={layer.color}><title>{layer.label}</title></circle>;
            })}
            {picked && picked >= lo && picked <= hi && (
              <line x1={x(picked)} x2={x(picked)} y1={top} y2={bottom} stroke="#fff" strokeDasharray="3 4" />
            )}
          </g>
        </svg>
      </div>
      <ul className="tutor-legend" aria-label="Trazos confirmados">
        {[...legend, ...readings.filter((layer) => layer.style === "exact")]
          .map((layer) => (
            <li key={layer.label}>
              <i data-style={layer.style} style={{ color: layer.color }} />
              {layer.label}
            </li>
          ))}
      </ul>
    </>
  );
}
