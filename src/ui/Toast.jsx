import { useEffect, useState } from 'react'
import { useStore } from '../state/store.js'

export default function Toast() {
  const toast = useStore((s) => s.toast)
  const [hiddenKey, setHiddenKey] = useState(null)
  const visible = Boolean(toast) && toast.key !== hiddenKey

  // Hide each message 2.4 s after it appears.
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setHiddenKey(toast.key), 2400)
    return () => clearTimeout(id)
  }, [toast])

  return (
    <div className="toast" data-visible={visible} role="status" aria-live="polite">
      {toast?.text}
    </div>
  )
}
