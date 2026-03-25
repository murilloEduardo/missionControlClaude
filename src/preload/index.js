import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // Agentes
  listAgents: () => ipcRenderer.invoke('agents:list'),
  setAgentStatus: (agentId, status) => ipcRenderer.invoke('agents:setStatus', { agentId, status }),

  // Tareas
  listTasks: (agentId) => ipcRenderer.invoke('tasks:list', agentId),
  createTask: (agentId, title) => ipcRenderer.invoke('tasks:create', { agentId, title }),
  completeTask: (taskId, output) => ipcRenderer.invoke('tasks:complete', { taskId, output }),
  failTask: (taskId, error) => ipcRenderer.invoke('tasks:fail', { taskId, error }),
  getTaskOutput: (taskId) => ipcRenderer.invoke('tasks:getOutput', taskId),

  // Logs
  listLogs: (agentId) => ipcRenderer.invoke('logs:list', agentId),
  addLog: (agentId, taskId, level, message) => ipcRenderer.invoke('logs:add', { agentId, taskId, level, message }),

  // Eventos en tiempo real
  onAgentsUpdated: (cb) => ipcRenderer.on('agents:updated', cb),
  onNewLog: (cb) => ipcRenderer.on('logs:new', (_, log) => cb(log)),
  offAgentsUpdated: () => ipcRenderer.removeAllListeners('agents:updated'),
  offNewLog: () => ipcRenderer.removeAllListeners('logs:new'),
})
