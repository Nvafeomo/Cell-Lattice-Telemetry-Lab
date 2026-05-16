type Props = {
  cells: number[]
  meanV: number
  selected: number | null
  onSelect: (index: number | null) => void
}

function cellStyle(v: number, mean: number): { bg: string; glow: string } {
  const devMv = Math.abs(v - mean) * 1000
  if (devMv < 4)
    return {
      bg: 'linear-gradient(155deg, rgba(98,240,200,0.38), rgba(15,18,28,0.95))',
      glow: '0 0 22px rgba(98,240,200,0.22)',
    }
  if (devMv < 10)
    return {
      bg: 'linear-gradient(155deg, rgba(124,196,255,0.2), rgba(15,18,28,0.95))',
      glow: '0 0 18px rgba(124,196,255,0.18)',
    }
  if (devMv < 18)
    return {
      bg: 'linear-gradient(155deg, rgba(255,184,106,0.36), rgba(20,16,12,0.96))',
      glow: '0 0 20px rgba(255,184,106,0.18)',
    }
  return {
    bg: 'linear-gradient(155deg, rgba(255,92,108,0.42), rgba(28,12,14,0.96))',
    glow: '0 0 26px rgba(255,92,108,0.28)',
  }
}

export function CellHeatmap({ cells, meanV, selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-7 gap-2 max-sm:grid-cols-2 sm:gap-2.5" role="list" aria-label="Per-cell voltage heat map">
      {cells.map((v, i) => {
        const { bg, glow } = cellStyle(v, meanV)
        const isOn = selected === i
        return (
          <button
            key={i}
            type="button"
            role="listitem"
            onClick={() => onSelect(isOn ? null : i)}
            className={`relative h-11 rounded-md border text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal-b)] sm:h-12 ${
              isOn
                ? 'border-[var(--color-signal-a)] ring-2 ring-[var(--color-signal-a)]/35'
                : 'border-white/10 hover:border-white/25'
            }`}
            style={{ background: bg, boxShadow: `${glow}, inset 0 1px 0 rgba(255,255,255,0.06)` }}
          >
            <span className="absolute left-1.5 top-1 font-mono text-[9px] uppercase tracking-widest text-white/45">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="absolute bottom-1 right-2 font-mono text-[11px] text-white/86">
              {v.toFixed(3)}
              <span className="ml-0.5 text-[9px] text-white/45">V</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
