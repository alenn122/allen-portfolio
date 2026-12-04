import { useEffect, useRef } from 'react'

const loopDuration = 44000
const fullTurn = 2 * Math.PI

type MeshPoint = {
  originX: number
  originY: number
  phase: number
  strength: number
  x: number
  y: number
}

// A seeded layout keeps the same clusters when the canvas is redrawn.
function sample(column: number, row: number, salt: number) {
  const value = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453
  return value - Math.floor(value)
}

function createPoints(width: number, height: number, spacing: number) {
  const points: MeshPoint[] = []
  const columns = Math.ceil(width / spacing)
  const rows = Math.ceil(height / spacing)

  for (let row = -1; row <= rows; row++) {
    for (let column = -1; column <= columns; column++) {
      if (sample(column, row, 1) < .16) continue
      points.push({
        originX: (column + sample(column, row, 2)) * spacing,
        originY: (row + sample(column, row, 3)) * spacing,
        phase: column * .55 + row * .38 + sample(column, row, 4) * 1.6,
        strength: .4 + sample(column, row, 5) * .6,
        x: 0,
        y: 0,
      })
    }
  }
  return points
}

function drawMesh(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  points: MeshPoint[],
  spacing: number,
  phase: number,
) {
  context.clearRect(0, 0, width, height)

  for (const point of points) {
    const angle = phase + point.phase
    point.x = point.originX + spacing * (.38 * Math.sin(angle) + .09 * Math.cos(phase * 2 - point.phase))
    point.y = point.originY + spacing * (.28 * Math.cos(angle) + .15 * Math.sin(phase * 2 + point.phase))
  }

  const reach = spacing * 1.55
  const reachSquared = reach * reach
  for (let index = 0; index < points.length; index++) {
    const point = points[index]
    for (let next = index + 1; next < points.length; next++) {
      const neighbor = points[next]
      const dx = point.x - neighbor.x
      const dy = point.y - neighbor.y
      const distanceSquared = dx * dx + dy * dy
      if (distanceSquared >= reachSquared) continue

      const proximity = 1 - distanceSquared / reachSquared
      context.globalAlpha = proximity * (.13 + .65 * point.strength * neighbor.strength)
      context.beginPath()
      context.moveTo(point.x, point.y)
      context.lineTo(neighbor.x, neighbor.y)
      context.stroke()
    }
  }

  for (const point of points) {
    context.globalAlpha = .22 + .64 * point.strength
    context.beginPath()
    context.arc(point.x, point.y, .55 + .95 * point.strength, 0, fullTurn)
    context.fill()
  }
}

export default function MeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return
    const ctx = context

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let points: MeshPoint[] = []
    let width = 0
    let height = 0
    let spacing = 0
    let elapsed = 0
    let previousTime: number | null = null
    let frame: number | null = null

    function paint() {
      drawMesh(ctx, width, height, points, spacing, (elapsed / loopDuration) * fullTurn)
    }

    function resize() {
      width = Math.max(1, canvas.clientWidth)
      height = Math.max(1, canvas.clientHeight)
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = .85
      spacing = Math.max(width < 600 ? 94 : 106, Math.sqrt(width * height / 105))
      points = createPoints(width, height, spacing)
      paint()
    }

    function animate(time: number) {
      if (previousTime !== null) elapsed = (elapsed + time - previousTime) % loopDuration
      previousTime = time
      paint()
      frame = requestAnimationFrame(animate)
    }

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      previousTime = null
    }

    function sync() {
      if (motion.matches || document.hidden) stop()
      else if (frame === null) frame = requestAnimationFrame(animate)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    canvas.addEventListener('contextrestored', resize)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    resize()
    sync()

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('contextrestored', resize)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="mesh-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
