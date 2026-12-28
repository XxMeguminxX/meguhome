import { useEffect, useRef, useState } from 'react'
import AboutCard from './components/AboutCard'
import CollectionCard from './components/CollectionCard'
import ProfileCard from './components/ProfileCard'
import WeatherWidget from './components/WeatherWidget'
import { config } from './config'

const paths = {
  home: 'm3 10 9-7 9 7v10H15v-7H9v7H3z',
  collection: 'M3 5h18v14H3z M4 17l5-6 4 4 3-3 5 5 M15 9h.1',
  links: 'm9 15 6-6 M8 10l-3 3a4 4 0 0 0 6 6l3-3 M16 14l3-3a4 4 0 0 0-6-6l-3 3',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  hat: 'm2 18 6-5 5-11 4 5-3-1 4 9 4 3q-10 5-20 0z M8 13q4 3 10 2',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Seal() {
  return <svg className="seal" aria-hidden="true" viewBox="0 0 400 400" fill="none" stroke="currentColor">
    {[195, 188, 166, 160, 115].map(r => <circle key={r} cx="200" cy="200" r={r} />)}
    {Array.from({length: 36}, (_, i) => <path key={i} transform={`rotate(${i * 10} 200 200)`} d="M200 12v14m-3-9 3-3 3 3" />)}
    <path d="m200 40 139 240H61z M200 360 61 120h278z M40 200 200 40l160 160-160 160z"/>
  </svg>
}

export default function App() {
  const [section, setSection] = useState(window.location.hash || '#home')
  const stageRef = useRef<HTMLDivElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !window.matchMedia) return
    const pointerMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    const reset = () => {
      cancelAnimationFrame(frame)
      stage.style.removeProperty('--depth-x')
      stage.style.removeProperty('--depth-y')
    }
    const move = (event: PointerEvent) => {
      if (!pointerMotion.matches || event.pointerType === 'touch') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect()
        stage.style.setProperty('--depth-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 18}px`)
        stage.style.setProperty('--depth-y', `${((event.clientY - rect.top) / rect.height - 0.5) * 12}px`)
      })
    }
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerleave', reset)
    pointerMotion.addEventListener('change', reset)
    return () => {
      reset()
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', reset)
      pointerMotion.removeEventListener('change', reset)
    }
  }, [])

  useEffect(() => {
    if (!window.IntersectionObserver || !detailsRef.current) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in-view')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.08 })
    for (const card of detailsRef.current.querySelectorAll('.card')) observer.observe(card)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const update = () => setSection(window.location.hash || '#home')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return <main className="page">
    <section className="poster" id="home" aria-label="Meguhome">
      <header className="mast">
        <a href="#home" className="brand"><i><Icon name="hat"/></i>{config.site.title}<b>.</b></a>
        <nav aria-label="Sections">{config.site.navLinks.map(l => <a key={l.href} href={l.href} aria-current={section === l.href ? 'location' : undefined}>{l.label}</a>)}</nav>
        <a className="avatar" href="#profile" aria-label="View Megumin profile"><img src="/thumb-megumin-official.png" alt=""/></a>
      </header>
      <div className="stage" ref={stageRef}>
        <div className="glints" aria-hidden="true"><i/><i/><i/><i/></div>
        <div className="sun" aria-hidden="true"><Seal/></div>
        <div className="portrait">
          <img src={config.character.imagePath} alt="Megumin in her crimson arch wizard robes and pointed hat"/>
        </div>
        <div className="intro">
          <p className="kicker"><span/> KonoSuba <b>✦</b> Character archive</p>
          <h1>{config.character.name}<em>.</em></h1>
          <p className="kana" lang="ja">めぐみん</p>
          <p className="summary">Arch Wizard of the Crimson Demons.<br/>Master of Explosion Magic.</p>
          <a href="#about" className="cta">Character profile <Icon name="arrow"/></a>
        </div>
        <span className="vertical" lang="ja" aria-hidden="true">紅魔族の魔法使い</span>
      </div>
      <div className="tiles">
        <a href="#collection" className="tile"><i><Icon name="collection"/></i><div><small>Artwork</small><strong>Collection</strong></div><span>↗</span></a>
        <a href="#about" className="tile"><i><Icon name="book"/></i><div><small>Character lore</small><strong>Grimoire</strong></div><span>↗</span></a>
        <a href="#links" className="tile"><i><Icon name="links"/></i><div><small>Bookmarks</small><strong>Quick links</strong></div><span>↗</span></a>
      </div>
    </section>
    <div className="details" ref={detailsRef}>
      <div id="about"><AboutCard/></div>
      <div id="collection"><CollectionCard/></div>
      <div id="profile"><ProfileCard/></div>
      <WeatherWidget {...config.weather}/>
      <section id="links" className="card p-5"><h2 className="font-bold">Pinned links</h2><div className="bookmarks">{config.quickLinks.map(l => <a key={l.url} href={l.url} target="_blank" rel="noreferrer"><span>{l.label}</span> ↗</a>)}</div></section>
    </div>
    <footer>Character artwork © KonoSuba 3 Production Committee · <a href="https://konosuba.com/3rd/character/">Official character archive ↗</a></footer>
  </main>
}
