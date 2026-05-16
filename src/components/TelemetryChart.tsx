import { useMemo, useState } from 'react'
import type { TelemetryPoint } from '../hooks/useSimulation'

type Props = {
  data: TelemetryPoint[]
  className?: string
}

type SeriesKey = 'voltage' | 'current' | 'temp'

const SERIES: { key: SeriesKey; label: string; color: string }[] = [
  { key: 'voltage', label: 'Pack V', color: 'var(--color-signal-a)' },
  { key: 'current', label: 'Bus A', color: 'var(--color-signal-b)' },
  { key: 'temp', label: 'Max °C', color: 'var(--color-signal-c)' },
]

export function TelemetryChart({ data, className = '' }: Props) {
  const [active, setActive] = useState<Record<SeriesKey, boolean>>({
    voltage: true,
    current: true,
    temp: true,
  })

  const paths = useMemo(() => {
    if (data.length < 2) return null
    const w = 640
    const h = 220
    const padX = 28
    const padY = 26
    const t0 = data[0].t
    const t1 = data[data.length - 1].t
    const span = Math.max(0.001, t1 - t0)
    const scaleX = (t: number) => padX + ((t - t0) / span) * (w - padX * 2)

    const pick = (key: SeriesKey) => data.map((d) => d[key])
    const bounds = (values: number[], pad: number) => {
      const lo = Math.min(...values)
      const hi = Math.max(...values)
      if (hi - lo < 1e-6) return { lo: lo - pad, hi: hi + pad }
      return { lo: lo - pad, hi: hi + pad }
    }

    const bV = bounds(pick('voltage'), 0.06)
    const bI = bounds(pick('current'), 3)
    const bT = bounds(pick('temp'), 0.6)

    const scaleY = (v: number, lo: number, hi: number) => {
      const n = (v - lo) / (hi - lo)
      return h - padY - n * (h - padY * 2)
    }

    const line = (key: SeriesKey, lo: number, hi: number) => {
      return data
        .map((d, i) => {
          const x = scaleX(d.t)
          const y = scaleY(d[key], lo, hi)
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
        })
        .join(' ')
    }

    const grids = Array.from({ length: 5 }, (_, i) => {
      const y = padY + ((i + 1) / 6) * (h - padY * 2)
      return `M${padX},${y.toFixed(1)} H${w - padX}`
    }).join(' ')

    return {
      w,
      h,
      grids,
      lineV: line('voltage', bV.lo, bV.hi),
      lineI: line('current', bI.lo, bI.hi),
      lineT: line('temp', bT.lo, bT.hi),
    }
  }, [data])

  if (!paths) {
    return (
      <div
        className={`glass-panel clip-chamfer grid-mesh flex min-h-[240px] items-center justify-center rounded-md ${className}`}
      >
        <p className="font-mono text-sm tracking-wide text-slate-400">arming trace…</p>
      </div>
    )
  }

  const toggle = (key: SeriesKey) => {
    setActive((m) => ({ ...m, [key]: !m[key] }))
  }

  return (
    <div className={`glass-panel clip-chamfer grid-mesh relative overflow-hidden rounded-md ${className}`}>
      <div className="absolute right-4 top-3 z-10 flex flex-wrap justify-end gap-2">
        {SERIES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => toggle(s.key)}
            className={`group flex items-center gap-2 rounded border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] transition ${
              active[s.key]
                ? 'border-white/15 bg-black/35 text-white/90 shadow-[0_0_0_1px_rgba(255,255,255,0.04)_inset]'
                : 'border-white/5 bg-black/20 text-white/35 hover:text-white/55'
            }`}
          >
            <span
              className="size-2 rounded-sm shadow-[0_0_12px_currentColor]"
              style={{ backgroundColor: s.color, color: s.color }}
              aria-hidden
            />
            {s.label}
          </button>
        ))}
      </div>

      <svg
        className="w-full touch-pan-y text-[var(--color-stroke)]"
        viewBox={`0 0 ${paths.w} ${paths.h}`}
        role="img"
        aria-label="Live pack voltage, bus current, and maximum temperature"
      >
        <title>Live telemetry traces</title>
        <path d={paths.grids} fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        {active.voltage && (
          <path
            d={paths.lineV}
            fill="none"
            stroke="var(--color-signal-a)"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 10px rgba(98,240,200,0.25))' }}
          />
        )}
        {active.current && (
          <path
            d={paths.lineI}
            fill="none"
            stroke="var(--color-signal-b)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.95"
            style={{ filter: 'drop-shadow(0 0 10px rgba(124,196,255,0.22))' }}
          />
        )}
        {active.temp && (
          <path
            d={paths.lineT}
            fill="none"
            stroke="var(--color-signal-c)"
            strokeWidth="1.75"
            strokeDasharray="6 6"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.95"
          />
        )}
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0a0c12] via-[#0a0c12]/40 to-transparent" />
    </div>
  )
}
