import * as cheerio from 'cheerio'

function trim(text, max = 140) {
  const t = (text || '').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max) + '…' : t
}

let counter = 0
function nextId() {
  counter += 1
  return 'b' + counter
}

/**
 * Turns raw HTML from an arbitrary page into the same block shape
 * ({ id, type, text, weight }) used by the demo sites, using simple
 * structural heuristics rather than a full semantic model.
 */
function extractBlocks(html) {
  const $ = cheerio.load(html)
  $('script, style, noscript, svg, iframe').remove()

  const blocks = []
  const seenText = new Set()

  const pushBlock = (type, text, weight = 'medium') => {
    const clean = trim(text)
    if (!clean || clean.length < 2) return
    const key = type + ':' + clean.slice(0, 40)
    if (seenText.has(key)) return
    seenText.add(key)
    blocks.push({ id: nextId(), type, text: clean, weight })
  }

  // Navigation
  $('nav, header [role="navigation"]').each((i, el) => {
    const links = $(el).find('a').map((_, a) => $(a).text().trim()).get().filter(Boolean)
    if (links.length) pushBlock('nav', links.slice(0, 12).join(' · '), 'high')
  })
  if (!blocks.some((b) => b.type === 'nav')) {
    const headerLinks = $('header a').map((_, a) => $(a).text().trim()).get().filter(Boolean)
    if (headerLinks.length > 2) pushBlock('nav', headerLinks.slice(0, 12).join(' · '), 'high')
  }

  // Hero / headings
  const h1 = $('h1').first().text()
  if (h1) pushBlock('hero', h1, 'high')
  $('h2').slice(0, 3).each((i, el) => pushBlock('content', $(el).text(), 'medium'))

  // Forms
  $('form').each((i, el) => {
    const fieldCount = $(el).find('input, select, textarea').length
    pushBlock('form', `Form with ${fieldCount || 'several'} field(s)`, 'high')
  })

  // Buttons / CTAs
  $('button, a.btn, a[class*="button"], a[class*="cta"]').slice(0, 6).each((i, el) => {
    const label = $(el).text() || $(el).attr('aria-label')
    if (label) pushBlock('cta', label, 'medium')
  })

  // Main content paragraphs
  const mainScope = $('main').length ? $('main') : $('body')
  mainScope.find('p').slice(0, 8).each((i, el) => {
    const text = $(el).text()
    if (text && text.length > 30) pushBlock('content', text, 'medium')
  })

  // Images (count only, as a single block, to avoid noise)
  const imgCount = mainScope.find('img').length
  if (imgCount > 0) pushBlock('image', `${imgCount} image(s) on the page`, 'low')

  // Sidebar / aside
  $('aside').each((i, el) => {
    const text = $(el).text()
    if (text) pushBlock('sidebar', text, 'low')
  })

  // Ad-like banners (heuristic: elements with "ad", "banner", "promo" in class/id)
  $('[class*="ad-" i], [class*="banner" i], [id*="banner" i], [class*="promo" i]').slice(0, 3).each((i, el) => {
    const text = $(el).text()
    pushBlock('banner-ad', text || 'Promotional banner', 'low')
  })

  // Footer
  const footerText = $('footer').first().text()
  if (footerText) pushBlock('footer', footerText, 'low')

  // Guarantee at least a minimal result even on very sparse pages
  if (blocks.length === 0) {
    const bodyText = $('body').text()
    pushBlock('content', bodyText || 'No readable content found on this page.', 'medium')
  }

  return blocks.slice(0, 14) // cap for a readable demo trace
}

export { extractBlocks }
