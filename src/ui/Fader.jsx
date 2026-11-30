import { useStore } from '../state/store.js'

// Full-screen fade to near-black while switching worlds or quick-travelling.
export default function Fader() {
  const fading = useStore((s) => s.fading)
  return <div className="fader" data-on={fading} aria-hidden="true" />
}
