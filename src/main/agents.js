import Anthropic from '@anthropic-ai/sdk'
import * as dotenv from 'dotenv'
import { getDB } from './db.js'
import { BrowserWindow } from 'electron'

dotenv.config()

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const AGENT_PROMPTS = {
  researcher: {
    system: `Eres un agente investigador especializado en economía y finanzas.
Tu tarea es analizar un tema económico o financiero de actualidad y producir:
1. Un resumen ejecutivo (3-4 párrafos)
2. 5 puntos clave más importantes
3. Ángulo de contenido para redes sociales (qué enfoque generaría más engagement)
Responde siempre en español.`,
    taskTitle: 'Investigar tendencias económicas'
  },
  content: {
    system: `Eres un agente creador de contenido especializado en economía y finanzas para redes sociales.
A partir de una investigación previa, produces:
1. Artículo de newsletter (400-600 palabras, tono cercano y educativo)
2. Guión para vídeo corto (60-90 segundos, con hook inicial potente)
Responde siempre en español.`,
    taskTitle: 'Generar artículo y guión de vídeo'
  },
  newsletter: {
    system: `Eres un agente editor de newsletter financiero.
Tu tarea es tomar un artículo y optimizarlo para email marketing:
1. Asunto del email (máx 50 caracteres, alta tasa de apertura)
2. Preview text (máx 90 caracteres)
3. Artículo formateado con estructura clara (intro, desarrollo, CTA)
Responde siempre en español.`,
    taskTitle: 'Formatear newsletter para envío'
  },
  video: {
    system: `Eres un agente de producción de vídeo para contenido financiero en redes sociales.
A partir de un guión, produces:
1. Guión final con timings (cada frase con su segundo aproximado)
2. Lista de imágenes/b-roll necesarios (5-8 clips descriptivos)
3. Descripción para TikTok/Reels (con hashtags relevantes en español)
Responde siempre en español.`,
    taskTitle: 'Preparar assets de vídeo'
  }
}

// Tópicos de ejemplo por agente (se pueden personalizar)
const DEFAULT_TOPICS = {
  researcher: 'Las tendencias económicas más relevantes de esta semana: inflación, mercados y oportunidades de inversión para el inversor particular',
  content: 'Basándote en el tema: cómo la inteligencia artificial está transformando los mercados financieros y creando nuevas oportunidades de inversión',
  newsletter: 'Prepara para envío el siguiente artículo sobre cómo los pequeños inversores pueden beneficiarse de la volatilidad del mercado actual',
  video: 'Crea los assets para un vídeo sobre: 3 errores que cometen los inversores principiantes y cómo evitarlos'
}

async function runAgent(agentId) {
  const db = getDB()
  const agent = db.data.agents.find(a => a.id === agentId)
  if (!agent) return

  const config = AGENT_PROMPTS[agentId]
  if (!config) return

  // Crear tarea en DB
  const taskId = db.data.nextTaskId++
  db.data.tasks.push({
    id: taskId,
    agent_id: agentId,
    title: config.taskTitle,
    status: 'running',
    output: null,
    created_at: Date.now(),
    completed_at: null
  })
  await db.write()
  broadcast('agents:updated')
  broadcastLog(agentId, taskId, 'info', `Iniciando tarea: ${config.taskTitle}`)

  try {
    broadcastLog(agentId, taskId, 'info', 'Conectando con Claude...')

    const message = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: config.system,
      messages: [{ role: 'user', content: DEFAULT_TOPICS[agentId] }]
    })

    const output = message.content[0].text

    // Completar tarea
    const task = db.data.tasks.find(t => t.id === taskId)
    task.status = 'completed'
    task.output = output
    task.completed_at = Date.now()
    await db.write()

    broadcastLog(agentId, taskId, 'success', `Tarea completada. Tokens usados: ${message.usage.input_tokens + message.usage.output_tokens}`)
    broadcast('agents:updated')

  } catch (err) {
    const task = db.data.tasks.find(t => t.id === taskId)
    if (task) {
      task.status = 'failed'
      task.output = err.message
      task.completed_at = Date.now()
      await db.write()
    }
    broadcastLog(agentId, taskId, 'error', `Error: ${err.message}`)
    broadcast('agents:updated')
  }
}

function broadcast(channel) {
  BrowserWindow.getAllWindows().forEach(w => w.webContents.send(channel))
}

function broadcastLog(agentId, taskId, level, message) {
  const db = getDB()
  const id = db.data.nextLogId++
  const log = { id, agent_id: agentId, task_id: taskId, level, message, created_at: Date.now() }
  db.data.logs.push(log)
  db.write()
  BrowserWindow.getAllWindows().forEach(w => w.webContents.send('logs:new', log))
}

export { runAgent }
