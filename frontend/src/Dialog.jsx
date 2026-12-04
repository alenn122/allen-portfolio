function closeFromBackdrop(event) {
  const dialog = event.currentTarget
  if (event.target !== dialog) return

  const { left, top, right, bottom } = dialog.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    dialog.close()
  }
}

export default function Dialog({ className, ...props }) {
  return <dialog {...props} className={`site-dialog ${className}`} onClick={closeFromBackdrop} />
}
