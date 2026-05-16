import type { LogEntry } from '../hooks/useSimulation'

type Props = {
  entries: LogEntry[]
}

const severityStyle: Record<LogEntry['severity'], string> = {
  info: 'text-signal-b border-signal-b/25 bg-signal-b/[0.07]',
  warn: 'text-signal-c border-signal-c/30 bg-signal-c/[0.08]',
  fault: 'text-alert border-alert/35 bg-alert/[0.09]',
}

export function EventLog({ entries }: Props) {
  return (
    <div className="glass-panel clip-chamfer grid-mesh max-h-[280px] overflow-hidden rounded-md">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-white/72">
          Field bus log
        </h2>
        <span className="font-mono text-[10px] tracking-widest text-white/38">rolling</span>
      </div>
      <ul className="max-h-[220px] space-y-0 overflow-y-auto overscroll-contain" aria-live="polite">
        {entries.map((e) => (
          <li
            key={e.id}
            className={`flex gap-3 border-b border-white/[0.04] px-4 py-2.5 text-[13px] leading-snug last:border-b-0`}
          >
            <span
              className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest ${severityStyle[e.severity]}`}
            >
              {e.severity}
            </span>
            <span className="min-w-[3.5rem] shrink-0 font-mono text-[11px] text-white/35">
              +{(e.t / 1000).toFixed(2)}s
            </span>
            <span className="text-white/78">{e.message}</span>
          </li>
        ))}
        {entries.length === 0 ? (
          <li className="px-4 py-8 text-center font-mono text-sm text-white/35">Quiet link. Waiting for frames…</li>
        ) : null}
      </ul>
    </div>
  )
}
