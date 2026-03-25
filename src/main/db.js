import { JSONFilePreset } from 'lowdb/node'
import { app } from 'electron'
import { join } from 'path'

let db

const DEFAULT_DATA = {
  agents: [
    { id: 'researcher', name: 'Agente Investigador', description: 'Monitoriza tendencias económicas y noticias', status: 'idle', created_at: Date.now() },
    { id: 'content', name: 'Agente de Contenido', description: 'Genera artículos y guiones de vídeo', status: 'idle', created_at: Date.now() },
    { id: 'newsletter', name: 'Agente Newsletter', description: 'Publica en Beehiiv / Substack', status: 'idle', created_at: Date.now() },
    { id: 'video', name: 'Agente Vídeo', description: 'Genera voz y assets para vídeos cortos', status: 'idle', created_at: Date.now() },
  ],
  tasks: [],
  logs: [],
  nextTaskId: 1,
  nextLogId: 1,
}

export async function initDB() {
  const dbPath = join(app.getPath('userData'), 'agent-monitor.json')
  db = await JSONFilePreset(dbPath, DEFAULT_DATA)
  return db
}

export function getDB() {
  return db
}
