import { useSimulation } from './hooks/useSimulation'
import { TelemetryChart } from './components/TelemetryChart'
import { CellHeatmap } from './components/CellHeatmap'
import { EventLog } from './components/EventLog'

function Stat({
  label,
  value,
  unit,
  hint,
  accent,
}: {
  label: string
  value: string
  unit?: string
  hint?: string
  accent?: 'a' | 'b' | 'c'
}) {
  const glow =
    accent === 'a' ? 'text-glow-a' : accent === 'b' ? 'text-glow-b' : accent === 'c' ? '' : ''
  const bar =
    accent === 'a'
      ? 'from-signal-a/80'
      : accent === 'b'
        ? 'from-signal-b/80'
        : accent === 'c'
          ? 'from-signal-c/80'
          : 'from-white/40'
  return (
    <div className="glass-panel clip-chamfer relative overflow-hidden rounded-md p-4">
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${bar} to-transparent`} />
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/40">{label}</p>
      <p className={`mt-3 font-mono text-2xl text-white/92 sm:text-[1.65rem] ${glow}`}>
        {value}
        {unit ? <span className="ml-1 text-base text-white/45">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-2 text-[13px] text-white/48">{hint}</p> : null}
    </div>
  )
}

export function App() {
  const {
    frame,
    paused,
    setPaused,
    speedLabel,
    cycleSpeed,
    selectedCell,
    setSelectedCell,
  } = useSimulation()

  if (!frame) {
    return (
      <div className="flex min-h-dvh items-center justify-center font-mono text-sm text-white/45">
        Initializing bench…
      </div>
    )
  }

  const sel =
    selectedCell !== null
      ? {
          idx: selectedCell,
          v: frame.cells[selectedCell]!,
          deltaMv: (frame.cells[selectedCell]! - frame.meanCellV) * 1000,
        }
      : null

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <header className="flex flex-col gap-6 border-b border-white/[0.07] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Cell Lattice Telemetry Lab
          </h1>
          <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-white/58">
            A dense, browser-only console for a 14s pack with live traces, a per-cell heat map, and bus
            events. Layout and contrast are tuned for quick reads next to hardware.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="glass-panel flex items-center gap-2 rounded-md border border-white/10 px-3 py-2 font-mono text-[11px] text-white/55">
            <span className="size-2 rounded-full bg-signal-a shadow-[0_0_12px_#62f0c8]" />
            live · {frame.clock}
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="clip-chamfer rounded-md border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-white/80 transition hover:border-white/25 hover:bg-white/[0.07]"
          >
            {paused ? 'Run' : 'Hold'}
          </button>
          <button
            type="button"
            onClick={cycleSpeed}
            className="clip-chamfer rounded-md border border-signal-b/35 bg-signal-b/[0.09] px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-signal-b transition hover:border-signal-b/55"
          >
            Sim {speedLabel}
          </button>
        </div>
      </header>

      <section className="mt-8 grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <Stat
            label="Pack voltage"
            value={frame.packVoltage.toFixed(2)}
            unit="V"
            hint={`Δ ripple ~${(frame.packVoltage - 51.8).toFixed(2)} V vs nominal bench`}
            accent="a"
          />
          <Stat
            label="Bus current"
            value={frame.packCurrent.toFixed(1)}
            unit="A"
            hint={frame.packCurrent < -20 ? 'HEV load envelope' : 'light regen / idle'}
            accent="b"
          />
          <Stat
            label="State of charge"
            value={frame.soc.toFixed(1)}
            unit="%"
            hint="Coulomb-truthy mock curve"
            accent="c"
          />
        </div>

        <div className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-white/72">
              Time series
            </h2>
            <p className="font-mono text-[10px] tracking-widest text-white/35">120 pt ring</p>
          </div>
          <TelemetryChart data={frame.history} />
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-3">
          <div className="glass-panel clip-chamfer rounded-md p-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/42">Thermal</h2>
            <dl className="mt-3 space-y-2 text-[14px]">
              <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-2">
                <dt className="text-white/45">Coolant inlet</dt>
                <dd className="font-mono text-signal-b">{frame.inletTemp.toFixed(1)} °C</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-2">
                <dt className="text-white/45">Pack peak</dt>
                <dd className="font-mono text-signal-c">{frame.maxTemp.toFixed(1)} °C</dd>
              </div>
              <div className="flex justify-between gap-3 pt-0.5">
                <dt className="text-white/45">ΔV spread</dt>
                <dd className="font-mono text-signal-a">{frame.imbalanceMv.toFixed(0)} mV</dd>
              </div>
            </dl>
          </div>

          <div className="glass-panel clip-chamfer flex flex-1 flex-col rounded-md p-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/42">Cell focus</h2>
            {sel ? (
              <div className="mt-3 space-y-2">
                <p className="font-display text-lg text-white/90">
                  Series cell <span className="font-mono text-signal-a">{String(sel.idx + 1).padStart(2, '0')}</span>
                </p>
                <p className="font-mono text-sm text-white/70">
                  {sel.v.toFixed(3)} V
                  <span className="ml-2 text-white/45">
                    ({sel.deltaMv >= 0 ? '+' : ''}
                    {sel.deltaMv.toFixed(1)} mV vs mean)
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  className="mt-2 font-mono text-[11px] uppercase tracking-widest text-signal-b underline-offset-4 hover:underline"
                >
                  clear pin
                </button>
              </div>
            ) : (
              <p className="mt-3 text-[14px] leading-relaxed text-white/45">
                Tap a tile in the lattice to pin a cell. Useful when chasing a weak tap in the string.
              </p>
            )}
          </div>
        </aside>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-white/72">
              14s lattice
            </h2>
            <p className="mt-1 text-[13px] text-white/45">
              Gradient encodes deviation from the series mean: cool mint is tight, citrus is worth a second look.
            </p>
          </div>
        </div>
        <div className="glass-panel clip-chamfer grid-mesh rounded-md p-4 sm:p-5">
          <CellHeatmap
            cells={frame.cells}
            meanV={frame.meanCellV}
            selected={selectedCell}
            onSelect={setSelectedCell}
          />
        </div>
      </section>

      <section className="mt-8">
        <EventLog entries={frame.logs} />
      </section>
    </div>
  )
}
