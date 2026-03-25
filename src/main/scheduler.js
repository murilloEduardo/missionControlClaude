import { runOrchestrator } from './orchestrator.js'
import { getDB } from './db.js'
import { BrowserWindow } from 'electron'

let timer = null
let intervalMs = 0
let nextRunAt = null

export function startScheduler(hours) {
  stopScheduler()
  intervalMs = hours * 60 * 60 * 1000
  nextRunAt = Date.now() + intervalMs

  const db = getDB()
  db.data.scheduler = { active: true, intervalHours: hours, nextRunAt }
  db.write()

  timer = setInterval(async () => {
    nextRunAt = Date.now() + intervalMs
    const db = getDB()
    db.data.scheduler.nextRunAt = nextRunAt
    await db.write()
    broadcastScheduler()
    runOrchestrator()
  }, intervalMs)

  broadcastScheduler()
}

export function stopScheduler() {
  if (timer) { clearInterval(timer); timer = null }
  nextRunAt = null
  intervalMs = 0

  const db = getDB()
  db.data.scheduler = { active: false, intervalHours: 0, nextRunAt: null }
  db.write()

  broadcastScheduler()
}

export function getSchedulerState() {
  return getDB().data.scheduler || { active: false, intervalHours: 0, nextRunAt: null }
}

function broadcastScheduler() {
  BrowserWindow.getAllWindows().forEach(w => w.webContents.send('scheduler:updated'))
}
