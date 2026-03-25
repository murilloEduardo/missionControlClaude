import Parser from 'rss-parser'

const parser = new Parser({ timeout: 10000 })

const FEEDS = [
  { name: 'BBC Sport Football', url: 'http://feeds.bbci.co.uk/sport/football/rss.xml' },
  { name: 'ESPN Soccer', url: 'https://www.espn.com/espn/rss/soccer/news' },
  { name: 'Marca Fútbol', url: 'https://e00-marca.uecdn.es/rss/futbol.xml' },
  { name: 'AS Fútbol', url: 'https://feeds.as.com/mrss-s/pages/as/site/as.com/section/futbol/portada/' },
  { name: 'Goal.com', url: 'https://www.goal.com/es/feeds/news?fmt=rss' },
  { name: 'Mundo Deportivo', url: 'https://www.mundodeportivo.com/rss/futbol.xml' },
]

export async function fetchLatestNews(maxPerFeed = 5) {
  const results = []

  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url)
      const items = parsed.items.slice(0, maxPerFeed).map(item => ({
        source: feed.name,
        title: item.title,
        summary: item.contentSnippet || item.content || '',
        date: item.pubDate || item.isoDate || '',
        link: item.link || ''
      }))
      results.push(...items)
    } catch {
      // Feed no disponible, continuar
    }
  }

  results.sort((a, b) => new Date(b.date) - new Date(a.date))
  return results.slice(0, 30)
}

export function formatNewsForPrompt(news) {
  if (!news.length) return 'No se pudieron obtener noticias en tiempo real.'
  return news.map(n =>
    `[${n.source}] ${n.title}\n${n.summary ? n.summary.slice(0, 200) : ''}\nFecha: ${n.date}`
  ).join('\n\n---\n\n')
}
