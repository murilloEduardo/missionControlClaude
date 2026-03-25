import { useState, useEffect } from 'react'

function formatCountdown(nextRunAt) {
  if (!nextRunAt) return null
  const diff = nextRunAt - Date.now()
  if (diff <= 0) return 'Ejecutando...'
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`
}

const INTERVALS = [
  { label: '30 min', value: 0.5 },
  { label: '1 hora', value: 1 },
  { label: '3 horas', value: 3 },
  { label: '6 horas', value: 6 },
  { label: '12 horas', value: 12 },
]

export default function Scheduler() {
  const [state, setState] = useState({ active: false, intervalHours: 1, nextRunAt: null })
  const [selectedHours, setSelectedHours] = useState(1)
  const [countdown, setCountdown] = useState(null)

  const load = async () => {
    const s = await window.api.getScheduler()
    setState(s)
    if (s.intervalHours) setSelectedHours(s.intervalHours)
  }

  useEffect(() => {
    load()
    window.api.onSchedulerUpdated(load)
    return () => window.api.offSchedulerUpdated()
  }, [])

  useEffect(() => {
    if (!state.active || !state.nextRunAt) { setCountdown(null); return }
    const tick = setInterval(() => setCountdown(formatCountdown(state.nextRunAt)), 1000)
    return () => clearInterval(tick)
  }, [state])

  const handleStart = async () => {
    await window.api.startScheduler(selectedHours)
    load()
  }

  const handleStop = async () => {
    await window.api.stopScheduler()
    load()
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">⏰</span>
        <h3 className="text-white font-medium">Automatización</h3>
        {state.active && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Activo
          </span>
        )}
      </div>

      <div className="flex gap-2 flex-wrap mb-4">
        {INTERVALS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setSelectedHours(opt.value)}
            disabled={state.active}
            className={`px-3 py-1.5 rounded-lg text-xs transition-colors disabled:opacity-40 ${
              selectedHours === opt.value
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {state.active && countdown && (
        <div className="mb-4 px-3 py-2 bg-slate-900 rounded-lg text-xs text-slate-400">
          Próxima ejecución en: <span className="text-emerald-400 font-mono">{countdown}</span>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={handleStart}
          disabled={state.active}
          className="flex-1 py-2 text-xs rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
        >
          Iniciar automatización
        </button>
        <button
          onClick={handleStop}
          disabled={!state.active}
          className="flex-1 py-2 text-xs rounded-lg bg-red-700 hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
        >
          Detener
        </button>
      </div>
    </div>
  )
}
