import { useState, type RefObject } from 'react'
import Dialog from './Dialog'
import Heading from './Heading'
import { cvUrl, profileImageUrl } from './profile'

export default function ProfileDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const [photoFailed, setPhotoFailed] = useState(false)

  function close() {
    dialogRef.current?.close()
  }

  return (
    <Dialog
      className="profile-dialog"
      id="hero-profile-dialog"
      ref={dialogRef}
      aria-labelledby="profile-name"
      aria-describedby="profile-intro"
    >
      <div className="profile-cover">
        {profileImageUrl && !photoFailed ? (
          <img src={profileImageUrl} alt="Jonathan Allen Mina" loading="lazy" onError={() => setPhotoFailed(true)} />
        ) : (
          <span className="profile-placeholder" aria-hidden="true">AM</span>
        )}
        <button className="profile-close" type="button" aria-label="Close profile" onClick={close}>
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="profile-details">
        <p className="profile-greeting">Hey! My name is</p>
        <Heading tag="h2" id="profile-name" aria-label="Jonathan Allen Mina">Jonathan Allen Mina,</Heading>
        <p id="profile-intro">and I&apos;m a BSIT student with a passion for all things tech.</p>

        <div className="profile-actions">
          <a className="profile-contact" href="mailto:jonathanallenmina122@gmail.com?subject=Hello Allen" onClick={close}>
            Get in Touch <span aria-hidden="true">→</span>
          </a>
          {cvUrl ? (
            <a href={cvUrl} target="_blank" rel="noreferrer" aria-label="View CV (opens in a new tab)">
              View CV <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button type="button" disabled title="CV link not yet available">View CV</button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
