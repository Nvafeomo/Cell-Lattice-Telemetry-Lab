import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type TelemetryPoint = {
  t: number
  voltage: number
  current: number
  temp: number
}

export type LogSeverity = 'info' | 'warn' | 'fault'

export type LogEntry = {
  id: string
  t: number
  severity: LogSeverity
  message: string
}

export type SimulationFrame = {
  elapsed: number
  packVoltage: number
  packCurrent: number
  soc: number
  inletTemp: number
  maxTemp: number
  meanCellV: number
  imbalanceMv: number
  cells: number[]
  history: TelemetryPoint[]
  logs: LogEntry[]
  clock: string
}

const CELL_COUNT = 14
const HISTORY_CAP = 120

function hash01(n: number): number {
  const x = Math.sin(n) * 43758.5453
  return x - Math.floor(x)
}

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000) % 3600
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export function useSimulation() {
  const [speedIndex, setSpeedIndex] = useState(1)
  const [paused, setPaused] = useState(false)
  const [selectedCell, setSelectedCell] = useState<number | null>(null)
  const [tick, setTick] = useState(0)
  const [frame, setFrame] = useState<SimulationFrame | null>(null)

  const startRef = useRef(performance.now())
  const historyRef = useRef<TelemetryPoint[]>([])
  const cellBiasRef = useRef<number[]>(
    Array.from({ length: CELL_COUNT }, (_, i) => (hash01(i + 1) - 0.5) * 0.012),
  )
  const logsRef = useRef<LogEntry[]>([])
  const logSeq = useRef(0)

  const speeds = useMemo(() => [0.5, 1, 2] as const, [])
  const intervalMs = Math.round(80 / speeds[speedIndex]!)

  const pushLog = useCallback((severity: LogSeverity, message: string) => {
    logSeq.current += 1
    const now = performance.now() - startRef.current
    logsRef.current = [
      {
        id: `L-${logSeq.current}`,
        t: now,
        severity,
        message,
      },
      ...logsRef.current,
    ].slice(0, 48)
  }, [])

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setTick((v) => v + 1), intervalMs)
    return () => clearInterval(id)
  }, [paused, intervalMs])

  useEffect(() => {
    const elapsed = (performance.now() - startRef.current) / 1000
    const phase = elapsed * 0.9

    const ripple =
      0.04 * Math.sin(phase * 2.1) +
      0.018 * Math.sin(phase * 5.3 + 1.2) +
      0.008 * Math.sin(elapsed * 11 + 0.4)

    const loadSwing = 0.55 * Math.sin(phase * 0.65) + 0.22 * Math.sin(phase * 1.7 + 0.8)
    const packVoltage = 51.8 + ripple * 4.2 + loadSwing * 0.15
    const packCurrent = -12 - loadSwing * 38 + 6 * Math.sin(phase * 2.4)
    const inletTemp = 24.5 + 3.2 * Math.sin(phase * 0.35 + 0.2) + 0.6 * Math.sin(elapsed * 4)
    const hotspot = Math.max(0, packCurrent < -28 ? (Math.sin(elapsed * 3) + 1) * 0.9 : 0)
    const maxTemp = inletTemp + 6 + hotspot

    const baseCellV = packVoltage / CELL_COUNT
    const cells = cellBiasRef.current.map((bias, i) => {
      const micro = 0.004 * Math.sin(phase * 3 + i * 0.31)
      return baseCellV + bias + micro
    })

    const meanV = cells.reduce((a, b) => a + b, 0) / cells.length
    const imbalanceMv = Math.max(...cells.map((v) => Math.abs((v - meanV) * 1000)))

    const point: TelemetryPoint = {
      t: elapsed,
      voltage: packVoltage,
      current: packCurrent,
      temp: maxTemp,
    }

    const hist = historyRef.current
    hist.push(point)
    if (hist.length > HISTORY_CAP) hist.shift()

    if (tick % 23 === 0 && tick > 0) {
      if (imbalanceMv > 18 && Math.random() < 0.35) {
        pushLog('warn', `Cell ΔV drift ${imbalanceMv.toFixed(0)} mV; balancing scheduled`)
      } else if (maxTemp > 38 && Math.random() < 0.25) {
        pushLog('warn', `Coolant loop trim: max temp ${maxTemp.toFixed(1)} °C`)
      } else if (Math.random() < 0.12) {
        pushLog('info', `CAN sync OK · jitter ${(2 + Math.random() * 1.4).toFixed(2)} ms`)
      }
    }
    if (tick % 41 === 0 && maxTemp > 42 && Math.random() < 0.2) {
      pushLog('fault', 'Thermal guard nearing threshold; derate considered')
    }

    setFrame({
      elapsed,
      packVoltage,
      packCurrent,
      soc: Math.min(
        99.9,
        Math.max(
          12,
          74 + 8 * Math.sin(phase * 0.22) + 2.5 * Math.sin(elapsed * 0.08) + loadSwing * 3,
        ),
      ),
      inletTemp,
      maxTemp,
      meanCellV: meanV,
      imbalanceMv,
      cells,
      history: [...hist],
      logs: [...logsRef.current],
      clock: formatClock(elapsed * 1000),
    })
  }, [tick, pushLog])

  const cycleSpeed = useCallback(() => {
    setSpeedIndex((i) => (i + 1) % speeds.length)
  }, [speeds.length])

  return {
    frame,
    paused,
    setPaused,
    speedLabel: `${speeds[speedIndex]}×`,
    cycleSpeed,
    selectedCell,
    setSelectedCell,
  }
}
