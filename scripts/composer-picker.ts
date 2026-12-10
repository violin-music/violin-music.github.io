/**
 * The index's composer filter: the composers as IMSLP's Clara lists them
 * (clara.imslp.org: "Bach, Johann Sebastian"), with their portraits
 * (images/composers/<id>.jpg, from IMSLP), the spellings the catalogue uses
 * read as one ("Bach", "J.S. Bach"). The composer table is lilyJS's
 * (src/music-practice-ui/composers.ts), shared with the Nota apps' library.
 * Build: bun build scripts/composer-picker.ts --minify --outfile composer-picker.js
 *
 * The page keeps its `<select id="composer-filter">` (hidden) as the filter's
 * value, a composer's id; over it, lilyJS's composer picker: the portraits,
 * and a field to type a name in.
 */
import { composerOfTune, composersOfTune, libraryComposers } from '../../lilyJS/src/music-practice-ui/composers'
import { attachComposerPicker } from '../../lilyJS/src/music-practice-ui/composerPicker'

type Tune = { composer?: string; title?: string }
const idOf = (t: Tune) => composerOfTune({ id: '', file: '', composer: t.composer })?.id ?? ''
/** Whether a tune is filed under composer `id`: its composer, or one it is attributed to (Albinoni's Adagio). */
const has = (t: Tune, id: string) => composersOfTune({ id: '', file: '', composer: t.composer, title: t.title }).some((c) => c.id === id)

/** Fill the hidden select with the catalogue's composers and draw the picker (lilyJS composerPicker.ts); returns its repaint. */
function attach(select: HTMLSelectElement, tunes: Tune[], onChange: () => void): () => void {
  const composers = libraryComposers(tunes.map((t, i) => ({ id: String(i), file: '', composer: t.composer, title: t.title })))
  for (const { composer, count } of composers) {
    const o = document.createElement('option')
    o.value = composer.id
    o.textContent = `${composer.name} (${count})`
    select.appendChild(o)
  }
  select.style.display = 'none'
  const picker = attachComposerPicker(document, {
    composers, total: tunes.length, value: select.value, allLabel: 'All Composers',
    portrait: (c) => (c.portrait ? `images/composers/${c.id}.jpg` : undefined),
    onChange: (id) => { select.value = id; onChange() },
  })
  select.after(picker.el)
  return () => picker.set(select.value)
}

/** A link's `?composer=` written before the ids (a name: "Bach") read as its composer's id. */
const fromParam = (value: string) => (value && !value.includes(' ') && value === value.toLowerCase() ? value : idOf({ composer: value }))

;(window as unknown as Record<string, unknown>).ComposerPicker = { attach, idOf, has, fromParam, composerOf: (t: Tune) => composerOfTune({ id: '', file: '', composer: t.composer }) }
