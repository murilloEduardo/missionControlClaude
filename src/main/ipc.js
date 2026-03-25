import { getDB } from './db.js'
import { runAgent } from './agents.js'
import { runOrchestrator } from './orchestrator.js'
import { startScheduler, stopScheduler, getSchedulerState } from './scheduler.js'
import { BrowserWindow } from 'electron'

export function registerIpcHandlers(ipcMain) {

  // Agentes
  ipcMain.handle('agents:list', () => {
    return getDB().data.agents
  })

  ipcMain.handle('agents:setStatus', async (_, { agentId, status }) => {
    const db = getDB()
    const agent = db.data.agents.find(a => a.id === agentId)
    if (agent) {
      agent.status = status
      await db.write()
      addLog(agentId, null, 'info', `Estado cambiado a: ${status}`)
      broadcastAgentUpdate()
      // Si se inicia, lanzar el agente correspondiente
      if (status === 'running') {
        if (agentId === 'orchestrator') {
          runOrchestrator()
        } else {
          runAgent(agentId)
        }
      }
    }
    return { ok: true }
  })

  // Tareas
  ipcMain.handle('tasks:list', (_, agentId) => {
    const tasks = getDB().data.tasks
    const filtered = agentId ? tasks.filter(t => t.agent_id === agentId) : tasks
    return [...filtered].sort((a, b) => b.created_at - a.created_at).slice(0, 50)
  })

  ipcMain.handle('tasks:create', async (_, { agentId, title }) => {
    const db = getDB()
    const id = db.data.nextTaskId++
    const task = { id, agent_id: agentId, title, status: 'running', output: null, created_at: Date.now(), completed_at: null }
    db.data.tasks.push(task)
    await db.write()
    addLog(agentId, id, 'info', `Tarea iniciada: ${title}`)
    broadcastAgentUpdate()
    return { id }
  })

  ipcMain.handle('tasks:complete', async (_, { taskId, output }) => {
    const db = getDB()
    const task = db.data.tasks.find(t => t.id === taskId)
    if (!task) return { ok: false }
    task.status = 'completed'
    task.output = output
    task.completed_at = Date.now()
    await db.write()
    addLog(task.agent_id, taskId, 'info', `Tarea completada: ${task.title}`)
    broadcastAgentUpdate()
    return { ok: true }
  })

  ipcMain.handle('tasks:fail', async (_, { taskId, error }) => {
    const db = getDB()
    const task = db.data.tasks.find(t => t.id === taskId)
    if (!task) return { ok: false }
    task.status = 'failed'
    task.output = error
    task.completed_at = Date.now()
    await db.write()
    addLog(task.agent_id, taskId, 'error', `Error: ${error}`)
    broadcastAgentUpdate()
    return { ok: true }
  })

  // Logs
  ipcMain.handle('logs:list', (_, agentId) => {
    const logs = getDB().data.logs
    const filtered = agentId ? logs.filter(l => l.agent_id === agentId) : logs
    return [...filtered].sort((a, b) => a.created_at - b.created_at).slice(-100)
  })

  ipcMain.handle('logs:add', (_, { agentId, taskId, level, message }) => {
    addLog(agentId, taskId, level, message)
    return { ok: true }
  })

  ipcMain.handle('tasks:getOutput', (_, taskId) => {
    return getDB().data.tasks.find(t => t.id === taskId) || null
  })

  // Scheduler
  ipcMain.handle('scheduler:get', () => getSchedulerState())
  ipcMain.handle('scheduler:start', (_, hours) => { startScheduler(hours); return { ok: true } })
  ipcMain.handle('scheduler:stop', () => { stopScheduler(); return { ok: true } })
}

async function addLog(agentId, taskId, level, message) {
  const db = getDB()
  const id = db.data.nextLogId++
  const log = { id, agent_id: agentId, task_id: taskId || null, level, message, created_at: Date.now() }
  db.data.logs.push(log)
  await db.write()
  broadcastLog(log)
}

function broadcastAgentUpdate() {
  BrowserWindow.getAllWindows().forEach(win => {
    win.webContents.send('agents:updated')
  })
}

function broadcastLog(log) {
  BrowserWindow.getAllWindows().forEach(win => {
    win.webContents.send('logs:new', log)
  })
}
