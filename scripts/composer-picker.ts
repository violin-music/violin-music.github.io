/**
 * The index's composer filter: the composers as IMSLP's Clara lists them
 * (clara.imslp.org: "Bach, Johann Sebastian"), with their portraits
 * (images/composers/<id>.jpg, from IMSLP), the spellings the catalogue uses
 * read as one ("Bach", "J.S. Bach"). The composer table is lilyJS's
 * (src/music-practice-ui/composers.ts), shared with the Nota apps' library.
 * Build: bun build scripts/composer-picker.ts --minify --outfile composer-picker.js
 *
 * The page keeps its `<select id="composer-filter">` (hidden) as the filter's
 * value, a composer's id; this draws a select with pictures over it.
 */
import { composerInitials, composerOfTune, libraryComposers, type Composer } from '../../lilyJS/src/music-practice-ui/composers'

type Tune = { composer?: string }
const idOf = (t: Tune) => composerOfTune({ id: '', file: '', composer: t.composer })?.id ?? ''

function face(c: Composer | null): HTMLElement {
  const initials = () => {
    const d = document.createElement('span')
    d.className = 'cp-face'
    d.textContent = c ? composerInitials(c) : '♪'
    return d
  }
  if (!c?.portrait) return initials()
  const img = document.createElement('img')
  img.className = 'cp-face'
  img.alt = ''
  img.loading = 'lazy'
  img.src = `images/composers/${c.id}.jpg`
  img.addEventListener('error', () => img.replaceWith(initials()))
  return img
}

/** Fill the hidden select with the catalogue's composers and draw the picker; returns its repaint. */
function attach(select: HTMLSelectElement, tunes: Tune[], onChange: () => void): () => void {
  const composers = libraryComposers(tunes.map((t, i) => ({ id: String(i), file: '', composer: t.composer })))
  for (const { composer, count } of composers) {
    const o = document.createElement('option')
    o.value = composer.id
    o.textContent = `${composer.name} (${count})`
    select.appendChild(o)
  }
  select.style.display = 'none'
  const box = document.createElement('div')
  box.className = 'composer-picker'
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'cp-button'
  button.setAttribute('aria-haspopup', 'listbox')
  button.setAttribute('aria-label', 'Composer')
  const list = document.createElement('div')
  list.className = 'cp-list'
  list.setAttribute('role', 'listbox')
  list.hidden = true
  const choices = [null, ...composers]
  const row = (c: (typeof composers)[number] | null) => {
    const r = document.createElement('span')
    r.className = 'cp-row'
    const name = document.createElement('span')
    name.className = 'cp-name'
    name.textContent = c ? c.composer.name : 'All Composers'
    const count = document.createElement('span')
    count.className = 'cp-count'
    count.textContent = String(c ? c.count : tunes.length)
    r.append(face(c?.composer ?? null), name, count)
    return r
  }
  const options = choices.map((c) => {
    const o = document.createElement('div')
    o.className = 'cp-option'
    o.setAttribute('role', 'option')
    o.tabIndex = -1
    o.append(row(c))
    o.addEventListener('click', () => choose(c?.composer.id ?? ''))
    return o
  })
  list.append(...options)
  const current = () => choices.findIndex((c) => (c?.composer.id ?? '') === select.value)
  const paint = () => {
    const chevron = document.createElement('span')
    chevron.className = 'cp-chevron'
    chevron.textContent = '▾'
    button.replaceChildren(row(choices[Math.max(0, current())] ?? null), chevron)
    options.forEach((o, i) => o.setAttribute('aria-selected', String(i === current())))
  }
  const outside = (e: Event) => { if (!box.contains(e.target as Node)) close() }
  const open = () => {
    list.hidden = false
    button.setAttribute('aria-expanded', 'true')
    const o = options[Math.max(0, current())]
    o.focus()
    o.scrollIntoView({ block: 'nearest' })
    document.addEventListener('pointerdown', outside, true)
  }
  const close = () => { list.hidden = true; button.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true) }
  const choose = (id: string) => { select.value = id; close(); paint(); button.focus(); onChange() }
  button.addEventListener('click', () => (list.hidden ? open() : close()))
  list.addEventListener('keydown', (e) => {
    const i = options.indexOf(document.activeElement as HTMLDivElement)
    const go = (j: number) => { const o = options[Math.max(0, Math.min(options.length - 1, j))]; o.focus(); o.scrollIntoView({ block: 'nearest' }) }
    if (e.key === 'ArrowDown') go(i + 1)
    else if (e.key === 'ArrowUp') go(i - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(options.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') choose(choices[i]?.composer.id ?? '')
    else if (e.key === 'Escape') { close(); button.focus() }
    else return
    e.preventDefault()
  })
  box.append(button, list)
  select.after(box)
  paint()
  return paint
}

/** A link's `?composer=` written before the ids (a name: "Bach") read as its composer's id. */
const fromParam = (value: string) => (value && !value.includes(' ') && value === value.toLowerCase() ? value : idOf({ composer: value }))

;(window as unknown as Record<string, unknown>).ComposerPicker = { attach, idOf, fromParam, composerOf: (t: Tune) => composerOfTune({ id: '', file: '', composer: t.composer }) }
