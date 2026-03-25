import Anthropic from '@anthropic-ai/sdk'
import * as dotenv from 'dotenv'
import { getDB } from './db.js'
import { fetchLatestNews, formatNewsForPrompt } from './feeds.js'
import { BrowserWindow } from 'electron'

dotenv.config()

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

async function callClaude(system, userMessage) {
  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2048,
    system,
    messages: [{ role: 'user', content: userMessage }]
  })
  return message.content[0].text
}

function log(agentId, taskId, level, message) {
  const db = getDB()
  const id = db.data.nextLogId++
  const entry = { id, agent_id: agentId, task_id: taskId, level, message, created_at: Date.now() }
  db.data.logs.push(entry)
  db.write()
  broadcast('logs:new', entry)
  broadcast('agents:updated')
}

function broadcast(channel, payload) {
  BrowserWindow.getAllWindows().forEach(w =>
    payload ? w.webContents.send(channel, payload) : w.webContents.send(channel)
  )
}

async function createTask(agentId, title) {
  const db = getDB()
  const id = db.data.nextTaskId++
  db.data.tasks.push({
    id, agent_id: agentId, title,
    status: 'running', output: null,
    created_at: Date.now(), completed_at: null
  })
  await db.write()
  broadcast('agents:updated')
  return id
}

async function completeTask(taskId, output) {
  const db = getDB()
  const task = db.data.tasks.find(t => t.id === taskId)
  task.status = 'completed'
  task.output = output
  task.completed_at = Date.now()
  await db.write()
  broadcast('agents:updated')
}

async function setAgentStatus(agentId, status) {
  const db = getDB()
  const agent = db.data.agents.find(a => a.id === agentId)
  if (agent) { agent.status = status; await db.write(); broadcast('agents:updated') }
}

export async function runOrchestrator() {
  const orchId = 'orchestrator'

  try {
    await setAgentStatus(orchId, 'running')
    log(orchId, null, 'info', '🚀 Pipeline iniciado — fútbol & Mundial 2026')

    // ─── PASO 1: INVESTIGADOR ─────────────────────────────────────
    await setAgentStatus('researcher', 'running')
    log('researcher', null, 'info', 'Obteniendo noticias deportivas en tiempo real...')
    const taskRes = await createTask('researcher', 'Investigar noticias deportivas')

    const rawNews = await fetchLatestNews(5)
    const newsText = formatNewsForPrompt(rawNews)
    log('researcher', taskRes, 'info', `${rawNews.length} noticias obtenidas`)

    const research = await callClaude(
      `Eres un analista deportivo especializado en fútbol mundial y el Mundial 2026.
Analiza las noticias reales de hoy y produce:
1. Resumen de los 3 temas más importantes del día en el fútbol
2. Conexión con el Mundial 2026 (si la hay): selecciones, clasificación, jugadores clave
3. El tema más viral para crear contenido en redes sociales y por qué generaría engagement
Basa tu análisis ÚNICAMENTE en las noticias proporcionadas. Menciona fuentes y fechas.
Responde en español con tono apasionado y cercano.`,
      `Noticias deportivas de hoy:\n\n${newsText}`
    )

    await completeTask(taskRes, research)
    await setAgentStatus('researcher', 'idle')
    log('researcher', taskRes, 'success', '✅ Investigación completada')

    // ─── PASO 2: ANÁLISIS ─────────────────────────────────────────
    await setAgentStatus('content', 'running')
    log('content', null, 'info', 'Generando análisis y artículo...')
    const taskCont = await createTask('content', 'Generar análisis deportivo')

    const content = await callClaude(
      `Eres un periodista deportivo especializado en fútbol y el Mundial 2026.
A partir de una investigación, escribe:
1. Artículo de análisis (400-500 palabras) con opinión experta, datos y contexto del Mundial 2026
2. Titular principal + 3 titulares alternativos (para probar cuál funciona mejor)
Tono: apasionado, informado, como si fuera para una audiencia hispanohablante de fútbol.
Responde en español.`,
      `Basándote en esta investigación, crea el análisis:\n\n${research}`
    )

    await completeTask(taskCont, content)
    await setAgentStatus('content', 'idle')
    log('content', taskCont, 'success', '✅ Análisis generado')

    // ─── PASO 3: THREAD X ─────────────────────────────────────────
    await setAgentStatus('thread', 'running')
    log('thread', null, 'info', 'Creando thread viral para X...')
    const taskX = await createTask('thread', 'Generar thread para X')

    const thread = await callClaude(
      `Eres un experto en crear threads virales de fútbol para X (Twitter).
Crea un thread de 8-10 tweets con estas reglas:
- Cada tweet máximo 280 caracteres
- Numerados: 1/, 2/, 3/...
- Primer tweet: hook brutal que obligue a seguir leyendo
- Incluye datos concretos, polémicas y opiniones fuertes
- Conecta con el Mundial 2026 cuando sea relevante
- Último tweet: CTA para seguir la cuenta @FinanzasMID (adaptar al contexto deportivo)
- Usa emojis de fútbol con criterio ⚽🏆
Responde en español.`,
      `Crea el thread basándote en este análisis:\n\n${content}`
    )

    await completeTask(taskX, thread)
    await setAgentStatus('thread', 'idle')
    log('thread', taskX, 'success', '✅ Thread listo para publicar en X')

    // ─── FIN ──────────────────────────────────────────────────────
    await setAgentStatus(orchId, 'idle')

    // Actualizar última ejecución
    const db = getDB()
    db.data.lastRun = Date.now()
    await db.write()

    log(orchId, null, 'success', '🎉 Pipeline completado — ve a Output para ver el thread')
    broadcast('scheduler:updated')

  } catch (err) {
    await setAgentStatus(orchId, 'error')
    log(orchId, null, 'error', `Pipeline fallido: ${err.message}`)
    for (const id of ['researcher', 'content', 'thread']) {
      await setAgentStatus(id, 'idle')
    }
  }
}
