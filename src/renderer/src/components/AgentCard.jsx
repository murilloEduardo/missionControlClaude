const STATUS_CONFIG = {
  idle: { label: 'Inactivo', color: 'bg-slate-500', dot: 'bg-slate-400' },
  running: { label: 'Activo', color: 'bg-emerald-600', dot: 'bg-emerald-400 animate-pulse' },
  paused: { label: 'Pausado', color: 'bg-yellow-600', dot: 'bg-yellow-400' },
  error: { label: 'Error', color: 'bg-red-600', dot: 'bg-red-400 animate-pulse' },
}

const AGENT_ICONS = {
  researcher: '🔍',
  content: '✍️',
  newsletter: '📧',
  video: '🎬',
}

export default function AgentCard({ agent, onStatusChange, onSelect }) {
  const config = STATUS_CONFIG[agent.status] || STATUS_CONFIG.idle

  return (
    <div
      className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-slate-500 transition-colors cursor-pointer group"
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{AGENT_ICONS[agent.id] || '🤖'}</span>
          <div>
            <h3 className="text-white font-medium">{agent.name}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{agent.description}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-white ${config.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          {config.label}
        </div>
      </div>

      <div className="flex gap-2 mt-4" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onStatusChange(agent.id, 'running')}
          disabled={agent.status === 'running'}
          className="flex-1 py-1.5 text-xs rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
        >
          Iniciar
        </button>
        <button
          onClick={() => onStatusChange(agent.id, 'paused')}
          disabled={agent.status !== 'running'}
          className="flex-1 py-1.5 text-xs rounded-lg bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
        >
          Pausar
        </button>
        <button
          onClick={() => onStatusChange(agent.id, 'idle')}
          disabled={agent.status === 'idle'}
          className="flex-1 py-1.5 text-xs rounded-lg bg-slate-600 hover:bg-slate-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
        >
          Detener
        </button>
      </div>
    </div>
  )
}
