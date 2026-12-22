import { useState } from 'react'

export default function ImageWithFallback({ src, alt, className = '', ...props }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  if (failed || !src) {
    return (
      <div className={`image-fallback ${className}`} role="img" aria-label={alt}>
        <span>M.</span>
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      onError={() => {
        setFailed(true)
        setLoaded(false)
      }}
      data-loading={!loaded}
      {...props}
    />
  )
}
