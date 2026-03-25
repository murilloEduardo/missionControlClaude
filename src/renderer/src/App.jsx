import { useState, useEffect, useCallback } from 'react'
import AgentCard from './components/AgentCard'
import LogViewer from './components/LogViewer'
import TaskHistory from './components/TaskHistory'
import OutputViewer from './components/OutputViewer'
import Scheduler from './components/Scheduler'

const TABS = ['Agentes', 'Historial', 'Logs', 'Output']

export default function App() {
  const [agents, setAgents] = useState([])
  const [logs, setLogs] = useState([])
  const [tasks, setTasks] = useState([])
  const [activeTab, setActiveTab] = useState('Agentes')
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)

  const loadAgents = useCallback(async () => {
    const data = await window.api.listAgents()
    setAgents(data)
  }, [])

  const loadTasks = useCallback(async () => {
    const data = await window.api.listTasks(selectedAgent?.id || null)
    setTasks(data)
  }, [selectedAgent])

  const loadLogs = useCallback(async () => {
    const data = await window.api.listLogs(selectedAgent?.id || null)
    setLogs(data.reverse())
  }, [selectedAgent])

  useEffect(() => {
    loadAgents()
    loadTasks()
    loadLogs()

    window.api.onAgentsUpdated(() => {
      loadAgents()
      loadTasks()
      loadLogs()
    })

    window.api.onNewLog((log) => {
      setLogs(prev => [...prev, log])
    })

    return () => {
      window.api.offAgentsUpdated()
      window.api.offNewLog()
    }
  }, [])

  useEffect(() => {
    loadTasks()
    loadLogs()
  }, [selectedAgent])

  const handleAgentStatusChange = async (agentId, status) => {
    await window.api.setAgentStatus(agentId, status)
    loadAgents()
  }

  const activeCount = agents.filter(a => a.status === 'running').length
  const completedToday = tasks.filter(t => {
    const today = new Date().setHours(0, 0, 0, 0)
    return t.status === 'completed' && t.created_at >= today
  }).length

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      {/* Header — draggable */}
      <div
        className="flex items-center justify-between px-6 bg-slate-900 border-b border-slate-700/50"
        style={{ paddingTop: '44px', paddingBottom: '12px', WebkitAppRegion: 'drag' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">⚽</span>
          <div>
            <h1 className="text-white font-semibold text-sm tracking-wide">MISSION CONTROL</h1>
            <p className="text-slate-500 text-xs">Mundial 2026 · Content Bot</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs" style={{ WebkitAppRegion: 'no-drag' }}>
          {activeCount > 0 && (
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {activeCount} activo{activeCount > 1 ? 's' : ''}
            </span>
          )}
          {completedToday > 0 && (
            <span className="text-slate-400">{completedToday} tareas hoy</span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-6 gap-1 bg-slate-900 border-b border-slate-700/50 pt-2">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm rounded-t transition-colors ${
              activeTab === tab
                ? 'text-white border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'Agentes' && (
          <div className="flex flex-col gap-4">
            <Scheduler />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agents.map(agent => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onStatusChange={handleAgentStatusChange}
                  onSelect={() => {
                    setSelectedAgent(agent)
                    setActiveTab('Logs')
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Historial' && (
          <TaskHistory
            tasks={tasks}
            agents={agents}
            onSelectTask={(task) => {
              setSelectedTask(task)
              setActiveTab('Output')
            }}
          />
        )}

        {activeTab === 'Logs' && (
          <LogViewer
            logs={logs}
            agents={agents}
            selectedAgent={selectedAgent}
            onSelectAgent={setSelectedAgent}
          />
        )}

        {activeTab === 'Output' && (
          <OutputViewer
            task={selectedTask}
            tasks={tasks}
            onSelectTask={setSelectedTask}
          />
        )}
      </div>
    </div>
  )
}
