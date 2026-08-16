// Server-side reasoning engine. Same decision schema as src/lib/transform.js
// on the frontend (kept deliberately identical so the client rendering logic
// doesn't need to know whether blocks came from a demo site or a real fetched
// page): { blockId, type, action, reason }.

const REASONS = {
  cognitive: {
    nav: 'Collapsed into a single guided menu — cognitive-load users lose track past 5 simultaneous options.',
    'banner-ad': 'Removed — competing attention triggers unrelated to the primary task increase cognitive switching cost.',
    hero: 'Kept, but shortened to one clear sentence — the primary task should be unambiguous at a glance.',
    cta: 'Reduced to a single primary action — multiple competing buttons force an unnecessary decision.',
    content: 'Reflowed into one item at a time instead of a dense block — parallel content streams overload working memory.',
    sidebar: 'Removed — secondary links and widgets add choices without adding task progress.',
    form: 'Restructured to one question per screen with a visible progress indicator — long forms are abandoned, not read.',
    footer: 'Collapsed to essential links only — footer sprawl is rarely needed mid-task.',
    image: 'Kept only if directly relevant to the primary task; decorative images removed to reduce visual noise.',
  },
  lowVision: {
    nav: 'Enlarged into a vertical list with high-contrast dividers — dense horizontal nav is hard to scan at low acuity.',
    'banner-ad': 'Removed — low-contrast decorative banners compete with legible content for limited visual attention.',
    hero: 'Enlarged and bolded with increased line height for scanning ease.',
    cta: 'Enlarged into a single high-contrast button — subtle secondary buttons are easy to lose against the page.',
    content: 'Reflowed to a single column with larger type — multi-column layouts force fatiguing horizontal eye tracking.',
    sidebar: 'Removed — small-font sidebar content is below a readable size threshold and rarely essential.',
    form: 'Fields enlarged with high-contrast labels placed directly above each input, not placeholder-only.',
    footer: 'Collapsed — dense small-print footers are effectively unreadable and rarely needed.',
    image: 'Resized for clarity; purely decorative images removed to reduce clutter.',
  },
  motor: {
    nav: 'Reduced to primary destinations shown as large tap targets — every extra item is an extra precise pointer movement.',
    'banner-ad': 'Removed — dismiss controls on banners are frequently tiny, high-effort targets.',
    hero: 'Kept as-is — no interaction required.',
    cta: 'Reduced to one large button (44px+ target) — choosing between similar-sized buttons risks mis-clicks.',
    content: 'Converted from hover-triggered elements to always-visible content — hover states are unreliable with limited fine motor control.',
    sidebar: 'Removed — dense link lists pack too many small targets close together.',
    form: 'Split into fewer, larger steps with big Next/Back controls instead of many small fields on one screen.',
    footer: 'Collapsed to essentials — reduces total interactive targets on the page.',
    image: 'Kept, resized so any linked images have generously sized tap areas.',
  },
}

function fallbackReason(profileId, block) {
  return `Simplified — ${block.type} elements are non-essential to the primary task for this profile.`
}

function planTransform(blocks, profileId) {
  const reasonMap = REASONS[profileId] || {}
  const steps = blocks.map((block) => {
    const reason = reasonMap[block.type] || fallbackReason(profileId, block)
    const action = reason.startsWith('Removed') || reason.startsWith('Collapsed to')
      ? 'remove'
      : reason.startsWith('Collapsed') || reason.startsWith('Reduced') || reason.startsWith('Restructured') || reason.startsWith('Split') || reason.startsWith('Converted')
      ? 'restructure'
      : 'enhance'
    return { blockId: block.id, type: block.type, action, reason }
  })

  const removed = steps.filter((s) => s.action === 'remove').length
  const restructured = steps.filter((s) => s.action === 'restructure').length
  const profileLabel = { cognitive: 'Cognitive Load', lowVision: 'Low Vision', motor: 'Motor Impairment' }[profileId] || profileId
  const summary = `Removed ${removed} low-value element${removed === 1 ? '' : 's'}, restructured ${restructured} for the ${profileLabel} profile.`

  return { steps, summary }
}

export { planTransform }
