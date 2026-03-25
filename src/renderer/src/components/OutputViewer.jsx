export default function OutputViewer({ task, tasks, onSelectTask }) {
  return (
    <div className="flex gap-4 h-full">
      {/* Lista de tareas con output */}
      <div className="w-64 shrink-0 bg-slate-800 rounded-xl border border-slate-700 overflow-auto">
        <div className="px-4 py-3 border-b border-slate-700 text-xs text-slate-400 uppercase">
          Outputs guardados
        </div>
        {tasks.filter(t => t.output).length === 0 && (
          <p className="text-slate-500 text-xs text-center py-8 px-4">Sin outputs aún.</p>
        )}
        {tasks.filter(t => t.output).map(t => (
          <button
            key={t.id}
            onClick={() => onSelectTask(t)}
            className={`w-full text-left px-4 py-3 text-sm border-b border-slate-700/50 hover:bg-slate-700/50 transition-colors ${
              task?.id === t.id ? 'bg-slate-700 text-white' : 'text-slate-300'
            }`}
          >
            <p className="truncate">{t.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {new Date(t.created_at).toLocaleDateString('es-ES')}
            </p>
          </button>
        ))}
      </div>

      {/* Contenido del output */}
      <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 overflow-auto">
        {!task ? (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm">
            Selecciona una tarea para ver su output
          </div>
        ) : (
          <div className="p-6">
            <div className="mb-4 pb-4 border-b border-slate-700 flex items-start justify-between">
              <div>
                <h2 className="text-white font-semibold">{task.title}</h2>
                <p className="text-slate-400 text-xs mt-1">
                  {new Date(task.created_at).toLocaleString('es-ES')}
                </p>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(task.output)
                  alert('Copiado al portapapeles')
                }}
                className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shrink-0 ml-4"
              >
                📋 Copiar
              </button>
            </div>
            <pre className="text-slate-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
              {task.output}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
