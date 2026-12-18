import { useEffect, useRef, useState } from 'react'
import { Godrays, Shader } from 'shaders/react'
import sky from '../assets/céu fundo.jpeg'
import clouds from '../assets/nuvens.png'
import buildings from '../assets/prédios.png'
import tree from '../assets/arvore.png'
import grass from '../assets/grama.png'
import './BackgroundScene.css'

const LAYERS = [
  { name: 'clouds', image: clouds, depth: 0.2 },
  { name: 'buildings', image: buildings, depth: 0.55 },
  { name: 'grass', image: grass, depth: 1 },
]

export function BackgroundScene() {
  const sceneRef = useRef(null)
  const treeRef = useRef(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches)

    updateMotionPreference()
    motionPreference.addEventListener('change', updateMotionPreference)

    return () => {
      motionPreference.removeEventListener('change', updateMotionPreference)
    }
  }, [])

  useEffect(() => {
    const scene = sceneRef.current
    const layers = scene.querySelectorAll('[data-parallax-depth]')
    const treeCanvas = treeRef.current
    const treeContext = treeCanvas.getContext('2d')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const treeImage = new Image()
    let frameId = null
    let treeLoaded = false
    let pointerX = 0
    let pointerY = 0

    if (!treeContext) {
      throw new Error('Canvas 2D context is unavailable for the tree background')
    }

    const drawTree = () => {
      if (!treeLoaded) return

      const { width, height } = treeCanvas.getBoundingClientRect()
      if (!width || !height) return

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const canvasWidth = Math.round(width * pixelRatio)
      const canvasHeight = Math.round(height * pixelRatio)

      if (treeCanvas.width !== canvasWidth || treeCanvas.height !== canvasHeight) {
        treeCanvas.width = canvasWidth
        treeCanvas.height = canvasHeight
      }

      treeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      treeContext.clearRect(0, 0, width, height)

      const scale = Math.max(
        width / treeImage.naturalWidth,
        height / treeImage.naturalHeight
      )
      const drawWidth = treeImage.naturalWidth * scale
      const drawHeight = treeImage.naturalHeight * scale
      const offsetX = (width - drawWidth) / 2
      const offsetY = (height - drawHeight) / 2
      const bandCount = Math.ceil(height / 4)
      const bandHeight = height / bandCount

      for (let index = 0; index < bandCount; index += 1) {
        const y = index * bandHeight
        const heightInfluence = 1 - y / height
        const sway = pointerX * 3 * heightInfluence * heightInfluence

        treeContext.drawImage(
          treeImage,
          0,
          (y - offsetY) / scale,
          treeImage.naturalWidth,
          bandHeight / scale,
          offsetX + sway,
          y,
          drawWidth,
          bandHeight + 0.5
        )
      }
    }

    const renderParallax = () => {
      frameId = null
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.parallaxDepth)
        layer.style.setProperty('--parallax-x', `${-pointerX * depth * 18}px`)
        layer.style.setProperty('--parallax-y', `${-pointerY * depth * 12}px`)
      })
      drawTree()
    }

    const scheduleRender = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(renderParallax)
      }
    }

    const handleTreeLoad = () => {
      treeLoaded = true
      scheduleRender()
    }

    const handleTreeError = () => {
      console.error('Failed to load the tree background asset')
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return

      pointerX = (event.clientX / window.innerWidth) * 2 - 1
      pointerY = (event.clientY / window.innerHeight) * 2 - 1

      scheduleRender()
    }

    const handlePointerOut = (event) => {
      if (!event.relatedTarget) resetParallax()
    }

    const resetParallax = () => {
      pointerX = 0
      pointerY = 0
      scheduleRender()
    }

    treeImage.addEventListener('load', handleTreeLoad)
    treeImage.addEventListener('error', handleTreeError)
    treeImage.src = tree
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerout', handlePointerOut)
    window.addEventListener('resize', scheduleRender)

    return () => {
      treeImage.removeEventListener('load', handleTreeLoad)
      treeImage.removeEventListener('error', handleTreeError)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerout', handlePointerOut)
      window.removeEventListener('resize', scheduleRender)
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
      <canvas
        ref={treeRef}
        className="background-scene__layer background-scene__layer--tree"
        data-parallax-depth="1"
      />
      <Shader className="background-scene__godrays" disableTelemetry>
        <Godrays
          center="top left"
          density={0.3}
          intensity={0.12}
          spotty={0.7}
          speed={prefersReducedMotion ? 0 : 0.12}
          rayColor="#fff2d6"
        />
      </Shader>
    </div>
  )
}
