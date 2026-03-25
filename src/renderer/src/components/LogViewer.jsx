import { useEffect, useRef } from 'react'

const LEVEL_COLORS = {
  info: 'text-blue-400',
  error: 'text-red-400',
  warn: 'text-yellow-400',
  success: 'text-emerald-400',
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('es-ES')
}

export default function LogViewer({ logs, agents, selectedAgent, onSelectAgent }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Filtro por agente */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => onSelectAgent(null)}
          className={`px-3 py-1 rounded-full text-xs transition-colors ${
            !selectedAgent ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Todos
        </button>
        {agents.map(a => (
          <button
            key={a.id}
            onClick={() => onSelectAgent(a)}
            className={`px-3 py-1 rounded-full text-xs transition-colors ${
              selectedAgent?.id === a.id ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      {/* Log stream */}
      <div className="flex-1 bg-slate-950 rounded-xl border border-slate-700 p-4 overflow-auto font-mono text-xs">
        {logs.length === 0 && (
          <p className="text-slate-500 text-center mt-8">Sin logs aún. Inicia un agente para ver actividad.</p>
        )}
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 py-0.5">
            <span className="text-slate-500 shrink-0">{formatTime(log.created_at)}</span>
            <span className={`shrink-0 ${LEVEL_COLORS[log.level] || 'text-slate-400'}`}>
              [{log.level?.toUpperCase()}]
            </span>
            <span className="text-slate-300">{log.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
