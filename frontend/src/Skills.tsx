import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import Heading from './Heading'
import './Skills.css'

const skillGroups = [
  {
    name: 'MERN',
    icon: 'm12 3 9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
    skills: ['MongoDB', 'Express', 'React', 'Node.js'],
    featured: true,
  },
  {
    name: 'Frontend',
    icon: 'M3 5h18v14H3z M3 9h18 M6 7h.01 M9 7h.01',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Tailwind CSS'],
  },
  {
    name: 'Backend',
    icon: 'M4 4h16v6H4z M4 14h16v6H4z M7 7h.01 M7 17h.01 M11 7h6 M11 17h6',
    skills: ['Node.js', 'Express.js', 'RESTful APIs', 'Mongoose', 'Socket.IO'],
  },
  {
    name: 'Databases',
    icon: 'M20 6a8 3 0 1 1-16 0 8 3 0 1 1 16 0z M4 6v12a8 3 0 0 0 16 0V6 M4 12a8 3 0 0 0 16 0',
    skills: ['MongoDB', 'MongoDB Atlas', 'MySQL'],
  },
  {
    name: 'Developer Tools',
    shortName: 'Tools',
    icon: 'M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4',
    skills: ['Git & GitHub', 'VS Code', 'Postman', 'npm / Yarn'],
  },
]

const count = skillGroups.length
const midpoint = Math.floor(count / 2)
const rotationDelay = 6500

function SkillIcon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

export default function Skills() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [canAnimate, setCanAnimate] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [keyboardFocused, setKeyboardFocused] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)
  const activeCard = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  const swipeStart = useRef<{ id: number; x: number; y: number } | null>(null)
  const didSwipe = useRef(false)
  const autoplaying = canAnimate && !paused && !hovered && !keyboardFocused

  useEffect(() => {
    if (!carouselRef.current) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false

    function sync() {
      setCanAnimate(visible && !document.hidden && !motion.matches)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35
      sync()
    }, { threshold: .35 })

    observer.observe(carouselRef.current)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!autoplaying) return
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % count)
    }, rotationDelay)
    return () => window.clearTimeout(timer)
  }, [autoplaying, activeIndex])

  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    activeCard.current?.focus({ preventScroll: true })
  }, [activeIndex])

  function select(index: number, focusCard = false) {
    moveFocus.current = focusCard
    setActiveIndex((index + count) % count)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    select(activeIndex + direction, event.target instanceof Element && Boolean(event.target.closest('.skill-deck')))
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return
    didSwipe.current = false
    if (event.pointerType === 'mouse') return
    swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current
    if (start?.id !== event.pointerId) return
    swipeStart.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    didSwipe.current = true
    select(activeIndex + (dx < 0 ? 1 : -1))
  }

  function preventSwipeClick(event: MouseEvent<HTMLDivElement>) {
    if (!didSwipe.current || event.detail === 0) return
    didSwipe.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <div
      className="skills-carousel"
      ref={carouselRef}
      role="region"
      aria-label="Skills carousel"
      onKeyDown={handleKeyDown}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(false) }}
      onFocus={(event) => setKeyboardFocused(event.target.matches(':focus-visible:not(.skill-autoplay)'))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false) }}
    >
      <div className="skill-toolbar">
        <button className="skill-autoplay" type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? 'Play autoplay' : 'Pause autoplay'}
        </button>
      </div>
      <div
        className="skill-deck"
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => { swipeStart.current = null }}
        onClickCapture={preventSwipeClick}
      >
        {skillGroups.map(({ name, shortName, icon, skills, featured }, index) => {
          const offset = (index - activeIndex + count + midpoint) % count - midpoint
          return (
            <div className="skill-slide" data-offset={offset} key={name} aria-hidden={Math.abs(offset) > 1 || undefined}>
              {offset === 0 ? (
                <div className="skill-details" ref={activeCard} tabIndex={-1}>
                  {featured && <p className="eyebrow">Featured stack</p>}
                  <div className="skill-detail-heading">
                    <SkillIcon path={icon} />
                    <Heading key={name} tag="h3">{name}</Heading>
                  </div>
                  <ul aria-label={`${name} skills`}>
                    {skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                </div>
              ) : (
                <button
                  className="skill-side-card"
                  type="button"
                  aria-label={`Show ${name} skills`}
                  disabled={Math.abs(offset) > 1}
                  onClick={() => select(index, true)}
                >
                  <SkillIcon path={icon} />
                  <span>{shortName || name}</span>
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="skill-controls">
        <button type="button" aria-label="Previous skill category" onClick={() => select(activeIndex - 1)}>
          <span aria-hidden="true">←</span>
        </button>
        <p className="skill-position" aria-live={autoplaying ? 'off' : 'polite'} aria-atomic="true">
          {skillGroups[activeIndex].name} <span>· {activeIndex + 1} of {count}</span>
        </p>
        <button type="button" aria-label="Next skill category" onClick={() => select(activeIndex + 1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
