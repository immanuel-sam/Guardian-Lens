'use client'

import { useEffect, useState } from 'react'

export function Toast({ message, type = 'info', onClose, duration = 2500 }) {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => { setOpen(false); onClose?.() }, duration)
    return () => clearTimeout(t)
  }, [duration, onClose])

  if (!open) return null
  const config = {
    info: { border: 'border-retro-yellow', text: 'text-retro-yellow' },
    success: { border: 'border-retro-green', text: 'text-retro-green' },
    error: { border: 'border-retro-red', text: 'text-retro-red' },
  }[type];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 p-1 bg-scanlines">
      <div className={`card-base px-4 py-2 text-sm font-bold uppercase tracking-widest ${config.border} bg-black/80 ${config.text}`}>
        {message}
      </div>
    </div>
  )
}


