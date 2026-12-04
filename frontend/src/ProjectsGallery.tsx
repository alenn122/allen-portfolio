import { useEffect, useRef, useState } from 'react'
import Dialog from './Dialog'
import Heading from './Heading'
import adaptivePreview from './assets/Adaptive_Learning_Environment.png'
import bantayPreview from './assets/bantay_sulong.jpg'
import expensePreview from './assets/expense_tracker.jpg'
import './ProjectsGallery.css'

type Project = {
  id: string
  title: string
  label?: string
  description: string
  stack: string[]
  image: { src: string; alt: string; width: number; height: number }
  demoUrl?: string
  githubUrl?: string
}

const projects: Project[] = [
  {
    id: 'adaptive-learning-environment',
    title: 'Adaptive Learning Environment (Capstone)',
    label: 'Adaptive Learning',
    description: 'A smart facility control platform for managing room access, schedules, and devices, with live occupancy tracking and access logs.',
    stack: ['React', 'Express', 'Node.js', 'MongoDB'],
    image: {
      src: adaptivePreview,
      alt: 'Adaptive Learning Environment dashboard showing room occupancy and live access activity',
      width: 3362,
      height: 1728,
    },
  },
  {
    id: 'expense-tracker',
    title: 'Expense Tracker',
    description: 'A full-stack app for logging and tracking personal expenses.',
    stack: ['React', 'Express', 'Node.js', 'MongoDB'],
    image: {
      src: expensePreview,
      alt: 'Expense Tracker dashboard showing income, expenses, balance, and spending charts',
      width: 1917,
      height: 948,
    },
  },
  {
    id: 'bantay-sulong',
    title: 'Bantay Sulong',
    description: 'A civic reporting and AI-powered government service platform for the City of San Pedro, Laguna.',
    stack: ['Angular', 'Express', 'Node.js', 'MongoDB'],
    image: {
      src: bantayPreview,
      alt: 'Bantay Sulong mobile home screen with a Start a Report button and issue categories',
      width: 389,
      height: 846,
    },
  },
]
const orbitDuration = 15000
const fullTurn = 2 * Math.PI

export default function ProjectsGallery() {
  const stageRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const elapsed = useRef(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const canOrbit = projects.length > 1
  const stopped = paused || hovered || keyboardFocus || Boolean(selected)

  useEffect(() => {
    if (!canOrbit || !stageRef.current) return

    const stage = stageRef.current
    const cards = stage.querySelectorAll<HTMLButtonElement>('.orbit-card')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame: number | null = null
    let lastTime: number | null = null
    let visible = false

    function paintOrbit() {
      const phase = (elapsed.current / orbitDuration) * fullTurn
      cards.forEach((card, index) => {
        const angle = phase + index * (fullTurn / cards.length)
        const depth = (1 + Math.cos(angle)) / 2
        card.style.setProperty('--orbit-x', `${Math.sin(angle) * 70}%`)
        card.style.setProperty('--orbit-depth', String(depth))
        card.style.setProperty('--orbit-layer', String(1 + Math.round(depth * 100)))
      })
    }

    function tick(time: number) {
      if (lastTime !== null) elapsed.current = (elapsed.current + time - lastTime) % orbitDuration
      lastTime = time
      paintOrbit()
      frame = requestAnimationFrame(tick)
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      lastTime = null
    }

    function sync() {
      const animatedLayout = !motion.matches
      if (animatedLayout) paintOrbit()
      stage.classList.toggle('is-orbit', animatedLayout)

      if (!animatedLayout || stopped || !visible || document.hidden) stop()
      else if (frame === null) frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(stage)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      stop()
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [canOrbit, stopped])

  useEffect(() => {
    const dialog = dialogRef.current
    if (selected && dialog && !dialog.open) dialog.showModal()
  }, [selected])

  return (
    <div className="projects-gallery">
      <div className="gallery-header">
        <p className="eyebrow">Project previews</p>
        {canOrbit && (
          <button className="orbit-control" type="button" onClick={() => setPaused(!paused)}>
            {paused ? 'Play orbit' : 'Pause orbit'}
          </button>
        )}
      </div>

      <div
        className="orbit-stage"
        ref={stageRef}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(false) }}
        onFocus={(event) => setKeyboardFocus(event.target.matches(':focus-visible'))}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false) }}
      >
        {projects.map((project) => (
          <button
            className="orbit-card"
            type="button"
            key={project.id}
            aria-haspopup="dialog"
            aria-label={`Open ${project.title} preview`}
            onClick={() => setSelected(project)}
          >
            <span className="orbit-preview">
              <img {...project.image} alt="" loading="lazy" />
            </span>
            <span className="orbit-caption">{project.label || project.title}</span>
          </button>
        ))}
      </div>

      <p className="gallery-note">Select a preview to open the project.</p>

      <Dialog
        className="project-dialog"
        ref={dialogRef}
        aria-labelledby="project-dialog-title"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <div className="project-dialog-header">
              <div>
                <p className="eyebrow">Project preview</p>
                <Heading tag="h3" id="project-dialog-title">{selected.title}</Heading>
              </div>
              <button className="orbit-control" type="button" onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
            <figure className="project-dialog-preview">
              <img {...selected.image} />
            </figure>
            <p className="project-dialog-description">{selected.description}</p>
            <ul className="project-stack" aria-label="Tech stack">
              {selected.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            {(selected.demoUrl || selected.githubUrl) && (
              <div className="project-dialog-links">
                {selected.demoUrl && <a href={selected.demoUrl} target="_blank" rel="noreferrer">Live demo ↗</a>}
                {selected.githubUrl && <a href={selected.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
              </div>
            )}
          </>
        )}
      </Dialog>
    </div>
  )
}
