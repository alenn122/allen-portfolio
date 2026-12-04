import { useEffect, useRef, useState } from 'react'
import CursorHalo from './CursorHalo'
import Heading from './Heading'
import Hero from './Hero'
import MeshBackground from './MeshBackground'
import ProjectsGallery from './ProjectsGallery'
import Skills from './Skills'
import { githubLink, githubProfileUrl } from './profile'
import logo from './assets/A logo.png'
import './App.css'

const configuredSocialLinks = [
  ['GitHub', githubProfileUrl],
  ['LinkedIn', import.meta.env.VITE_LINKEDIN_URL?.trim()],
  ['Facebook', import.meta.env.VITE_FACEBOOK_URL?.trim()],
].filter(([, url]) => url)
const socialLinks = configuredSocialLinks.length > 0 ? configuredSocialLinks : [
  ['GitHub', 'https://github.com/alenn122'],
  ['LinkedIn', 'https://www.linkedin.com/in/jonathan-allen-mina-165408414/'],
  ['Facebook', 'https://www.facebook.com/jonathanallen.wagasmina'],
]
const sectionLinks = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Projects', '#projects'],
]
const quickLinks = [['Home', '#home'], ...sectionLinks]
const floatingThreshold = 64
const mobileNavQuery = '(max-width: 680px)'

function SiteHeader() {
  const [floating, setFloating] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function updateFloating() {
      setFloating(window.scrollY >= floatingThreshold)
    }

    window.addEventListener('scroll', updateFloating, { passive: true })
    updateFloating()
    return () => window.removeEventListener('scroll', updateFloating)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const mobile = window.matchMedia(mobileNavQuery)

    function closeOnDesktop() {
      if (!mobile.matches) setMenuOpen(false)
    }

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setMenuOpen(false)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setMenuOpen(false)
      toggleRef.current?.focus()
    }

    mobile.addEventListener('change', closeOnDesktop)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    closeOnDesktop()

    return () => {
      mobile.removeEventListener('change', closeOnDesktop)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  return (
    <header
      className={floating ? 'site-header is-floating' : 'site-header'}
      data-menu-open={menuOpen ? '' : undefined}
      ref={headerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
      }}
    >
      <div className="site-header-inner">
        <a className="site-brand" href="#home" aria-label="alenn home" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="" width="1024" height="1024" />
        </a>
        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d={menuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
        <nav id="site-navigation" aria-label="Main navigation">
          {sectionLinks.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer id="contact" className="footer-area">
      <div className="page-width site-footer">
        <div className="footer-grid">
          <div>
            <a className="footer-brand" href="#home" aria-label="alenn home">
              <img src={logo} alt="" width="1024" height="1024" />
            </a>
            <p className="footer-summary">BSIT student who enjoys building for the web.</p>
          </div>

          <nav aria-labelledby="footer-quick-links">
            <Heading tag="h2" id="footer-quick-links">Quick Links</Heading>
            <ul className="footer-links">
              {quickLinks.map(([label, href]) => (
                <li key={href}><a href={href}>{label}</a></li>
              ))}
            </ul>
          </nav>

          <div>
            <Heading tag="h2">Connect</Heading>
            <ul className="footer-links footer-socials">
              {socialLinks.map(([label, href]) => (
                <li key={label}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <p className="footer-copyright">© {new Date().getFullYear()} alenn. All rights reserved.</p>
      </div>
    </footer>
  )
}

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('home')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0)
    })

    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  function scrollToTop() {
    document.querySelector<HTMLAnchorElement>('.site-brand')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  if (!visible) return null

  return (
    <button className="back-to-top" type="button" aria-label="Back to top" onClick={scrollToTop}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5m-6 6 6-6 6 6" />
      </svg>
    </button>
  )
}

type SectionHeadingProps = {
  label: string
  lines: string[]
  from?: 'left' | 'right'
}

function SectionHeading({ label, lines, from }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      <Heading tag="h2" from={from} className="section-title" aria-label={lines.join(' ')}>
        {lines.flatMap((line, index) => index === 0 ? [line] : [
          <span key={line} className="heading-line-break" aria-hidden="true" />,
          line,
        ])}
      </Heading>
    </div>
  )
}

function App() {
  useEffect(() => {
    // The section anchors are rendered after the browser first reads the URL.
    const anchor = document.getElementById(window.location.hash.slice(1))
    if (anchor && window.scrollY === 0) anchor.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="portfolio-site">
      <MeshBackground />
      <CursorHalo />
      <SiteHeader />
      <main>
        <Hero />

        <div className="content-area">
          <div className="page-width">
            <section id="about" className="detail-section">
              <SectionHeading label="01 / About" lines={['A little', 'about me']} from="left" />
              <div>
                <div className="section-body">
                  <p>Hi! I&apos;m alenn, a BS Information Technology student who&apos;s passionate about technology and web development. In my free time, I enjoy watching tech videos and building websites.</p>
                  <p>I&apos;m always learning and exploring what&apos;s new in tech. I use what I learn to improve my skills and build better experiences for the web.</p>
                  <a
                    className="text-link"
                    href={githubLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {githubProfileUrl ? 'GitHub' : 'Find me on GitHub'} <span aria-hidden="true">↗</span>
                  </a>
                </div>
                <div className="about-facts">
                  <div className="about-card">
                    <Heading tag="h3">Education</Heading>
                    <p>BS Information Technology</p>
                    <p className="about-school">Lyceum of San Pedro</p>
                  </div>
                  <div className="about-card">
                    <Heading tag="h3">Interests</Heading>
                    <ul>
                      <li>Web Development</li>
                      <li>Tech Innovation</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="skills" className="detail-section detail-section--reverse">
              <SectionHeading label="02 / Skills" lines={['Skills', '& tools']} />
              <Skills />
            </section>

            <section id="projects" className="detail-section projects-section">
              <SectionHeading label="03 / Projects" lines={['Selected', 'projects']} from="left" />
              <ProjectsGallery />
            </section>
          </div>
        </div>
      </main>

      <Footer />
      <BackToTop />
    </div>
  )
}

export default App
