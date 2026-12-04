import { useSyncExternalStore } from 'react'
import TextEngine from 'spring-text-engine'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const settled = { opacity: 1, x: 0 }
const fromRight = { opacity: 0, x: 40 }
const fromLeft = { opacity: 0, x: -40 }
const wordBelow = { opacity: 0, y: 40 }
const wordSettled = { opacity: 1, y: 0 }
const spring = { tension: 210, friction: 26 }

function subscribeToMotion(onChange) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches
}

export default function Heading({ tag, from = 'right', children, ...props }) {
  const reducedMotion = useSyncExternalStore(subscribeToMotion, getReducedMotion, () => true)
  const start = from === 'left' ? fromLeft : fromRight
  const animation = from === 'bottom' ? {
    wordOut: reducedMotion ? wordSettled : wordBelow,
    wordIn: wordSettled,
    wordConfig: spring,
    wordClassName: 'heading-word',
  } : {
    lineOut: reducedMotion ? settled : start,
    lineIn: settled,
    lineConfig: spring,
    lineStagger: 80,
    lineClassName: 'heading-word',
  }

  return (
    <TextEngine
      key={reducedMotion ? 'static' : 'animated'}
      {...props}
      tag={tag}
      mode="once"
      enabled={!reducedMotion}
      overflow
      {...animation}
    >
      {children}
    </TextEngine>
  )
}
