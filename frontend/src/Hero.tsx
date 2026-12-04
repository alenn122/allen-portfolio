import { useRef } from 'react'
import Heading from './Heading'
import ProfileDialog from './ProfileDialog'
import './Hero.css'

const title = 'ALLEN'

export default function Hero() {
  const profileRef = useRef<HTMLDialogElement>(null)

  return (
    <section className="hero" id="home" aria-labelledby="hero-heading">
      <div className="hero-profile">
        <Heading tag="h1" from="bottom" className="hero-title" id="hero-heading" style={{ justifyContent: 'center' }}>
          {title}
        </Heading>
        <button
          className="hero-profile-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-controls="hero-profile-dialog"
          onClick={() => profileRef.current?.showModal()}
        >
          <span>View profile <span aria-hidden="true">↗</span></span>
        </button>
      </div>

      <a className="hero-scroll" href="#about">
        <span>Scroll</span>
        <span className="hero-scroll-line" aria-hidden="true" />
      </a>
      <ProfileDialog dialogRef={profileRef} />
    </section>
  )
}
