const MESSAGES = {
  unsupported: {
    title: 'Your browser can’t show the 3D lab',
    body: 'MicroWorld needs WebGL, which this browser or device doesn’t support or has turned off. Try an up-to-date version of Safari, Chrome or Firefox.',
  },
  lost: {
    title: 'The 3D view stopped',
    body: 'Your device ran out of graphics resources, which can happen when many tabs or apps are open. Reloading usually fixes it.',
  },
  error: {
    title: 'Something went wrong in the 3D view',
    body: 'An unexpected error stopped the scene. Reloading usually fixes it.',
  },
}

export default function Fallback({ reason }) {
  const { title, body } = MESSAGES[reason] ?? MESSAGES.error
  return (
    <div className="fallback">
      <div className="fallback-card">
        <p className="eyebrow">MicroWorld</p>
        <h1>{title}</h1>
        <p>{body}</p>
        {reason !== 'unsupported' && (
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        )}
      </div>
    </div>
  )
}
