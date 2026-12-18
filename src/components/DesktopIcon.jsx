import { useRef } from 'react'

export function DesktopIcon({ id, icon, alt, label, onOpen }) {
  const iconRef = useRef(null)

  return (
    <button
      ref={iconRef}
      type="button"
      className="icone"
      onClick={() => onOpen(id, iconRef.current)}
    >
      <div className="bolha">
        <img src={icon} alt={alt} />
      </div>
      <span className="fonte-arquivo">{label}</span>
    </button>
  )
}
