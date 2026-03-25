const STATUS_COLORS = {
  pending: 'text-slate-400 bg-slate-700',
  running: 'text-blue-300 bg-blue-900',
  completed: 'text-emerald-300 bg-emerald-900',
  failed: 'text-red-300 bg-red-900',
}

function formatDate(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('es-ES')
}

export default function TaskHistory({ tasks, agents, onSelectTask }) {
  const agentMap = Object.fromEntries(agents.map(a => [a.id, a]))

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      {tasks.length === 0 && (
        <p className="text-slate-500 text-center py-12">Sin tareas aún.</p>
      )}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase">
            <th className="text-left px-5 py-3">Tarea</th>
            <th className="text-left px-5 py-3">Agente</th>
            <th className="text-left px-5 py-3">Estado</th>
            <th className="text-left px-5 py-3">Creada</th>
            <th className="text-left px-5 py-3">Completada</th>
            <th className="px-5 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => (
            <tr
              key={task.id}
              className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
            >
              <td className="px-5 py-3 text-white">{task.title}</td>
              <td className="px-5 py-3 text-slate-300">
                {agentMap[task.agent_id]?.name || task.agent_id}
              </td>
              <td className="px-5 py-3">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[task.status] || ''}`}>
                  {task.status}
                </span>
              </td>
              <td className="px-5 py-3 text-slate-400 text-xs">{formatDate(task.created_at)}</td>
              <td className="px-5 py-3 text-slate-400 text-xs">{formatDate(task.completed_at)}</td>
              <td className="px-5 py-3">
                {task.output && (
                  <button
                    onClick={() => onSelectTask(task)}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Ver output →
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
