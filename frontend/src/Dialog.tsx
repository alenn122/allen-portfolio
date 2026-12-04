import type { ComponentPropsWithRef, MouseEvent } from 'react'

function closeFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget
  if (event.target !== dialog) return

  const { left, top, right, bottom } = dialog.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    dialog.close()
  }
}

type DialogProps = Omit<ComponentPropsWithRef<'dialog'>, 'onClick'> & { className: string }

export default function Dialog({ className, ...props }: DialogProps) {
  return <dialog {...props} className={`site-dialog ${className}`} onClick={closeFromBackdrop} />
}
