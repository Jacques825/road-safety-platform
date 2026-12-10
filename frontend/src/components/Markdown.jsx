import { Lightbulb } from 'lucide-react'

/**
 * Renders the small text format used in lessons, WITHOUT using innerHTML,
 * so lesson text can never inject HTML or scripts into the page.
 *
 * Supported:  ## Heading   ### Subheading   - bullet   1. numbered
 *             > note (shown as a callout)   **bold**   blank line = new paragraph
 */
function inline(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={`${keyPrefix}-${index}`} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
      : part,
  )
}

function parse(source) {
  const blocks = []
  let current = null
  const flush = () => { if (current) blocks.push(current); current = null }

  for (const raw of (source || '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) { flush(); continue }
    let match
    if ((match = line.match(/^(#{2,3})\s+(.*)$/))) {
      flush(); blocks.push({ type: match[1].length === 2 ? 'h2' : 'h3', text: match[2] })
    } else if ((match = line.match(/^[-*]\s+(.*)$/))) {
      if (current?.type !== 'ul') { flush(); current = { type: 'ul', items: [] } }
      current.items.push(match[1])
    } else if ((match = line.match(/^\d+[.)]\s+(.*)$/))) {
      if (current?.type !== 'ol') { flush(); current = { type: 'ol', items: [] } }
      current.items.push(match[1])
    } else if ((match = line.match(/^>\s?(.*)$/))) {
      if (current?.type !== 'note') { flush(); current = { type: 'note', lines: [] } }
      current.lines.push(match[1])
    } else {
      if (current?.type !== 'p') { flush(); current = { type: 'p', lines: [] } }
      current.lines.push(line)
    }
  }
  flush()
  return blocks
}

export default function Markdown({ source }) {
  return (
    <div className="space-y-4 text-[17px] leading-relaxed text-slate-700">
      {parse(source).map((block, index) => {
        const key = `b${index}`
        switch (block.type) {
          case 'h2': return <h2 key={key} className="pt-2 text-xl font-bold text-ink">{inline(block.text, key)}</h2>
          case 'h3': return <h3 key={key} className="pt-1 text-lg font-semibold text-ink">{inline(block.text, key)}</h3>
          case 'ul':
          case 'ol': {
            const List = block.type
            return (
              <List key={key} className={`space-y-1.5 pl-6 ${block.type === 'ul' ? 'list-disc' : 'list-decimal'} marker:text-primary`}>
                {block.items.map((item, i) => <li key={i}>{inline(item, `${key}-${i}`)}</li>)}
              </List>
            )
          }
          case 'note':
            return (
              <aside key={key} className="flex gap-3 rounded-xl border-l-4 border-accent bg-accent-soft p-4 text-amber-950">
                <Lightbulb className="mt-1 size-5 shrink-0 text-amber-600" aria-hidden="true" />
                <p>{inline(block.lines.join(' '), key)}</p>
              </aside>
            )
          default:
            return <p key={key}>{inline(block.lines.join(' '), key)}</p>
        }
      })}
    </div>
  )
}
