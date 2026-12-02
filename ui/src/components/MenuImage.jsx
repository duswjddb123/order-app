import { useState } from 'react'

export default function MenuImage({ src, alt }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="menu-image menu-image-fallback" role="img" aria-label={alt}>
        <span>COZY</span>
      </div>
    )
  }

  return <img className="menu-image" src={src} alt={alt} onError={() => setFailed(true)} />
}
