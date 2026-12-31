import { ChevronDown, List } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

const narrow = '(max-width: 760px)'

export function LessonContents({ article, source }: {
  article: RefObject<HTMLElement | null>
  source: string
}) {
  const [sections, setSections] = useState<HTMLElement[]>([])
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(() => !matchMedia(narrow).matches)
  const list = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const body = article.current?.firstElementChild
    if (!body) return
    const headings = Array.from(body.querySelectorAll<HTMLElement>(':scope > h1, :scope > h2, :scope > h3'))
      .filter(h => h.textContent?.trim())
    const main = headings.filter(h => h.tagName !== 'H3')
    setSections(main.length >= 2 ? main : headings)
  }, [article, source])

  const barHeight = useRef(60)
  useLayoutEffect(() => {
    const bar = document.querySelector('.sidebar')
    const grid = article.current?.closest<HTMLElement>('.reader-grid')
    if (!bar || !grid) return
    const measure = () => {
      barHeight.current = bar.getBoundingClientRect().height
      grid.style.setProperty('--bar-height', barHeight.current + 'px')
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [article])

  useEffect(() => {
    const media = matchMedia(narrow)
    const resize = () => setOpen(!media.matches)
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])

  useLayoutEffect(() => {
    if (sections.length < 2) return
    const update = () => {
      const line = matchMedia(narrow).matches ? barHeight.current + 90 : 48
      let i = 0
      while (i + 1 < sections.length && sections[i + 1].getBoundingClientRect().top <= line) i++
      setActive(i)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [sections])

  useLayoutEffect(() => {
    const box = list.current
    const item = box?.children[active]
    if (!box || !item || !open) return
    const bounds = box.getBoundingClientRect()
    const row = item.getBoundingClientRect()
    if (row.top < bounds.top) box.scrollTop += row.top - bounds.top
    else if (row.bottom > bounds.bottom) box.scrollTop += row.bottom - bounds.bottom
  }, [active, open, sections])

  if (sections.length < 2) return null
  return <nav className="panel lesson-toc" aria-label="Mục lục bài học">
    <button className="toc-toggle" aria-expanded={open} aria-controls="toc-list" onClick={() => setOpen(!open)}>
      <List size={19} /> Mục lục <span>{active + 1} / {sections.length}</span><ChevronDown size={17} />
    </button>
    <div id="toc-list" ref={list} hidden={!open}>
      {sections.map((heading, i) => (
        <button key={i} aria-current={i === active ? 'location' : undefined} onClick={() => {
          if (matchMedia(narrow).matches) setOpen(false)
          heading.tabIndex = -1
          heading.focus({ preventScroll: true })
          requestAnimationFrame(() => heading.scrollIntoView({ block: 'start' }))
        }}>{heading.textContent}</button>
      ))}
    </div>
  </nav>
}
