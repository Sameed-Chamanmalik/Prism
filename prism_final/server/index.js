import express from 'express'
import cors from 'cors'
import { extractBlocks } from './extract.js'
import { planTransform } from './reasoning.js'

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 5174

app.post('/api/analyze', async (req, res) => {
  const { url, profile } = req.body || {}

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'Missing "url" in request body.' })
  }
  let target
  try {
    target = new URL(url)
    if (!/^https?:$/.test(target.protocol)) throw new Error('bad protocol')
  } catch {
    return res.status(400).json({ error: 'That doesn\'t look like a valid http(s) URL.' })
  }
  if (!['cognitive', 'lowVision', 'motor'].includes(profile)) {
    return res.status(400).json({ error: 'Missing or invalid "profile".' })
  }

  try {
    const response = await fetch(target.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PrismAccessibilityBot/1.0)',
        Accept: 'text/html',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) {
      return res.status(502).json({
        error: `The site responded with status ${response.status}. It may block automated requests, or the URL may be wrong.`,
      })
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('text/html')) {
      return res.status(415).json({ error: 'That URL did not return an HTML page.' })
    }

    const html = await response.text()
    const blocks = extractBlocks(html)
    const plan = planTransform(blocks, profile)

    res.json({
      site: { url: target.toString(), blocks },
      plan,
    })
  } catch (err) {
    const message =
      err.name === 'TimeoutError'
        ? 'The site took too long to respond (10s timeout). Try a different URL.'
        : 'Could not fetch that URL — it may block automated requests, require login, or be unreachable.'
    res.status(502).json({ error: message })
  }
})

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`Prism analysis server running on http://localhost:${PORT}`)
})
