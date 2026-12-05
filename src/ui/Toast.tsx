import { CloseButton } from '@mantine/core'
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import type { Message } from '../game/useGame'

// The game's messages as a toast at the foot of the screen, instead of a bar
// that held a line of the table's height all game (Harry, 20261205).
//
// Guide: persistent-toast-notifications. The toast is popover="manual" where
// the browser has popovers, so it sits in the top layer and no tap elsewhere
// dismisses it; older browsers get the same box as a fixed element. A live
// region that is always in the page announces the text, because a live region
// added at the moment of the message is often not read. The same text stays
// reachable by other means: a hint also lights the cards it names, and the
// rules are in How to play.

const supportsPopover = typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover')

/** How long a message stays up: long enough to read, warnings longer. */
function lifetime(m: Message): number {
  const reading = 2500 + m.text.length * 45
  return Math.min(m.tone === 'warn' ? 12000 : 9000, Math.max(4000, reading))
}

export function GameToast({
  message,
  hidden,
  persist,
  action,
}: {
  message: Message
  /** A dialog or the menu is open: say nothing over it (the guide's rule). */
  hidden: boolean
  /** Keep the toast up until this turns false (the Finish offer). */
  persist: boolean
  action?: ReactNode
}): ReactElement {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const text = message.text.trim()

  // Each new message shows the toast again; a plain move (empty text) clears it.
  useEffect(() => {
    setOpen(text.length > 0)
  }, [message, text])

  useEffect(() => {
    if (!open || persist) return
    const t = window.setTimeout(() => setOpen(false), lifetime(message))
    return () => window.clearTimeout(t)
  }, [open, persist, message])

  // The Finish offer brings the toast back even when the message has not changed.
  useEffect(() => {
    if (persist) setOpen(true)
  }, [persist])

  const shown = open && !hidden && text.length > 0

  useEffect(() => {
    const el = box.current
    if (!el || !supportsPopover) return
    try {
      if (shown && !el.matches(':popover-open')) el.showPopover()
      if (!shown && el.matches(':popover-open')) el.hidePopover()
    } catch {
      // A popover already in the wanted state throws in some browsers; nothing to do.
    }
  }, [shown])

  return (
    <div role="region" aria-label="Game messages" className="toast-region">
      <div role="status" aria-live="polite" className="sr-only">
        {text}
      </div>
      <div ref={box} popover={supportsPopover ? 'manual' : undefined} className={`toast tone-${message.tone}${shown ? ' is-shown' : ''}`}>
        <span className="toast-text">{text}</span>
        {action}
        <CloseButton
          size="sm"
          variant="transparent"
          className="toast-close"
          aria-label="Dismiss message"
          onClick={() => setOpen(false)}
        />
      </div>
    </div>
  )
}
