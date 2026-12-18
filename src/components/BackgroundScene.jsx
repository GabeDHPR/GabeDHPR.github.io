import { useEffect, useRef } from 'react'
import sky from '../assets/céu fundo.jpeg'
import clouds from '../assets/nuvens.png'
import buildings from '../assets/prédios.png'
import tree from '../assets/arvore.png'
import grass from '../assets/grama.png'
import './BackgroundScene.css'

const LAYERS = [
  { name: 'clouds', image: clouds, depth: 0.2 },
  { name: 'buildings', image: buildings, depth: 0.55 },
  { name: 'grass', image: grass, depth: 0.35 },
  { name: 'tree', image: tree, depth: 1 },
]

export function BackgroundScene() {
  const sceneRef = useRef(null)

  useEffect(() => {
    const scene = sceneRef.current
    const layers = scene.querySelectorAll('[data-parallax-depth]')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frameId = null
    let pointerX = 0
    let pointerY = 0

    const renderParallax = () => {
      frameId = null
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.parallaxDepth)
        layer.style.setProperty('--parallax-x', `${-pointerX * depth * 18}px`)
        layer.style.setProperty('--parallax-y', `${-pointerY * depth * 12}px`)
      })
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return

      pointerX = (event.clientX / window.innerWidth) * 2 - 1
      pointerY = (event.clientY / window.innerHeight) * 2 - 1

      if (frameId === null) {
        frameId = window.requestAnimationFrame(renderParallax)
      }
    }

    const handlePointerOut = (event) => {
      if (!event.relatedTarget) resetParallax()
    }

    const resetParallax = () => {
      pointerX = 0
      pointerY = 0
      if (frameId === null) {
        frameId = window.requestAnimationFrame(renderParallax)
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerout', handlePointerOut)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerout', handlePointerOut)
      if (frameId !== null) window.cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <div className="background-scene" ref={sceneRef} aria-hidden="true">
      <img className="background-scene__sky" src={sky} alt="" />
      {LAYERS.map(({ name, image, depth }) => (
        <img
          key={name}
          className={`background-scene__layer background-scene__layer--${name}`}
          src={image}
          alt=""
          data-parallax-depth={depth}
        />
      ))}
    </div>
  )
}
