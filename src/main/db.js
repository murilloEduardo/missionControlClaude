import { JSONFilePreset } from 'lowdb/node'
import { app } from 'electron'
import { join } from 'path'

let db

const DEFAULT_DATA = {
  agents: [
    { id: 'orchestrator', name: '⚡ Orquestador', description: 'Pipeline completo: noticias → análisis → thread X', status: 'idle', created_at: Date.now() },
    { id: 'researcher', name: '🔍 Investigador', description: 'Obtiene noticias deportivas en tiempo real', status: 'idle', created_at: Date.now() },
    { id: 'content', name: '✍️ Analista', description: 'Genera análisis y artículo deportivo', status: 'idle', created_at: Date.now() },
    { id: 'thread', name: '🐦 Thread X', description: 'Crea thread viral para X sobre fútbol & Mundial 2026', status: 'idle', created_at: Date.now() },
  ],
  tasks: [],
  logs: [],
  nextTaskId: 1,
  nextLogId: 1,
  lastRun: null,
  scheduler: { active: false, intervalHours: 0, nextRunAt: null },
}

export async function initDB() {
  const dbPath = join(app.getPath('userData'), 'agent-monitor.json')
  db = await JSONFilePreset(dbPath, DEFAULT_DATA)

  // Migración: añadir agentes nuevos si no existen
  let changed = false
  for (const agent of DEFAULT_DATA.agents) {
    if (!db.data.agents.find(a => a.id === agent.id)) {
      db.data.agents.unshift(agent)
      changed = true
    }
  }
  // Actualizar nombres/descripciones
  for (const agent of DEFAULT_DATA.agents) {
    const existing = db.data.agents.find(a => a.id === agent.id)
    if (existing && (existing.name !== agent.name || existing.description !== agent.description)) {
      existing.name = agent.name
      existing.description = agent.description
      changed = true
    }
  }
  if (changed) await db.write()

  return db
}

export function getDB() {
  return db
}
