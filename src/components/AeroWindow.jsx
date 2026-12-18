import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const MARGEM_TELA = 16

export function AeroWindow({
  id,
  title,
  icon,
  isOpen,
  anchorRect,
  openTrigger,
  zIndex,
  defaultPosition,
  windowClassName = '',
  bodyClassName = '',
  onClose,
  onFocus,
  children,
}) {
  const windowRef = useRef(null)
  const [isClosing, setIsClosing] = useState(false)
  const [isOpening, setIsOpening] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(defaultPosition || null)
  const [transformOrigin, setTransformOrigin] = useState('center')
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen)

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen)
    if (isOpen) {
      setIsClosing(false)
      setIsOpening(true)
    } else {
      const prefereMenosMovimento = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
      setIsOpening(false)
      setIsClosing(!prefereMenosMovimento)
    }
  }

  const prevOpenRef = useRef(false)

  // Position near clicked icon when opening
  useLayoutEffect(() => {
    const el = windowRef.current
    if (!el) return

    if (isOpen && !prevOpenRef.current) {
      if (anchorRect) {
        const larguraJanela = el.offsetWidth
        const alturaJanela = el.offsetHeight

        let left = anchorRect.right + 16
        let top = anchorRect.top

        const maxLeft = window.innerWidth - larguraJanela - MARGEM_TELA
        const maxTop = window.innerHeight - alturaJanela - MARGEM_TELA

        left = Math.max(MARGEM_TELA, Math.min(left, maxLeft))
        top = Math.max(MARGEM_TELA, Math.min(top, maxTop))

        setPosition({ left, top })
        setTransformOrigin('top left')
      } else {
        setTransformOrigin('center')
      }
    }

    prevOpenRef.current = isOpen
  }, [isOpen, openTrigger, anchorRect])

  // Global mousemove/mouseup listeners for window dragging
  const dragOffsetRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (evento) => {
      const el = windowRef.current
      if (!el) return

      const larguraJanela = el.offsetWidth
      const alturaJanela = el.offsetHeight

      let novoLeft = evento.clientX - dragOffsetRef.current.x
      let novoTop = evento.clientY - dragOffsetRef.current.y

      novoLeft = Math.max(0, Math.min(novoLeft, window.innerWidth - larguraJanela))
      novoTop = Math.max(0, Math.min(novoTop, window.innerHeight - alturaJanela))

      setPosition({ left: novoLeft, top: novoTop })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  const handleTitlebarMouseDown = (evento) => {
    if (evento.target.closest('.aero-caption')) return
    const el = windowRef.current
    if (!el) return

    const retangulo = el.getBoundingClientRect()
    dragOffsetRef.current = {
      x: evento.clientX - retangulo.left,
      y: evento.clientY - retangulo.top,
    }

    setIsDragging(true)
    onFocus(id)
    evento.preventDefault()
  }

  const handleCloseClick = () => {
    onClose(id)
  }

  const handleAnimationEnd = (evento) => {
    if (evento.target !== windowRef.current) return
    if (isOpening) {
      setIsOpening(false)
    }
    if (isClosing) {
      setIsClosing(false)
    }
  }

  const isVisible = isOpen || isClosing
  const windowClasses = [
    'aero-window',
    windowClassName,
    isOpening ? 'abrindo' : '',
    isClosing ? 'fechando' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const style = {
    display: isVisible ? 'block' : 'none',
    zIndex,
    transformOrigin,
    ...(position ? { left: `${position.left}px`, top: `${position.top}px` } : {}),
  }

  return (
    <div
      ref={windowRef}
      id={id}
      className={windowClasses}
      style={style}
      onMouseDown={() => onFocus(id)}
      onAnimationEnd={handleAnimationEnd}
    >
      <div
        className={`aero-titlebar${isDragging ? ' arrastando' : ''}`}
        onMouseDown={handleTitlebarMouseDown}
      >
        <img src={icon} className="aero-titlebar-icon" alt="icon" />
        <div className="aero-titlebar-text">{title}</div>
        <div className="aero-caption">
          <button className="min" title="Minimizar" type="button" />
          <button className="max" title="Maximizar" type="button" />
          <button
            className="close"
            title="Fechar"
            type="button"
            onClick={handleCloseClick}
          />
        </div>
      </div>

      <div className={`aero-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>
        {children}
      </div>

      <div className="aero-statusbar">
        <div className="aero-gripper" />
      </div>
    </div>
  )
}
