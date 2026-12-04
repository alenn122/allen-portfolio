import { useEffect, useRef } from 'react'

export default function CursorHalo() {
  const haloRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!haloRef.current) return
    const halo = haloRef.current
    const preference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0
    let frame: number | null = null
    let lastTime: number | null = null
    let visible = false

    function position() {
      halo.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    function follow(time: number) {
      const easing = 1 - Math.exp(-((lastTime === null ? 16 : time - lastTime) / 65))
      lastTime = time
      x += (targetX - x) * easing
      y += (targetY - y) * easing
      if (Math.abs(targetX - x) + Math.abs(targetY - y) < 0.4) {
        x = targetX
        y = targetY
        frame = null
        lastTime = null
      } else {
        frame = requestAnimationFrame(follow)
      }
      position()
    }

    function hide() {
      visible = false
      halo.classList.remove('is-visible', 'is-interactive')
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      lastTime = null
    }

    function move(event: PointerEvent) {
      const target = event.target instanceof Element ? event.target : null
      if (!preference.matches || event.pointerType !== 'mouse' ||
          target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) {
        hide()
        return
      }

      targetX = event.clientX
      targetY = event.clientY
      halo.classList.toggle('is-interactive', Boolean(target?.closest('a[href], button:enabled')))
      if (!visible) {
        visible = true
        x = targetX
        y = targetY
        position()
        halo.classList.add('is-visible')
      }
      if (frame === null && (x !== targetX || y !== targetY)) frame = requestAnimationFrame(follow)
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide()
    }

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', move, { passive: true })
    document.addEventListener('pointerout', leave)
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('blur', hide)
    preference.addEventListener('change', hide)

    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', move)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('blur', hide)
      preference.removeEventListener('change', hide)
      hide()
    }
  }, [])

  return <div ref={haloRef} className="cursor-halo" aria-hidden="true" />
}
