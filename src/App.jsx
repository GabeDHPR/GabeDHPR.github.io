import { useCallback, useRef, useState } from 'react'
import { BackgroundScene } from './components/BackgroundScene'
import { DesktopIcon } from './components/DesktopIcon'
import { AeroWindow } from './components/AeroWindow'
import { MsnChat } from './components/MsnChat'
import { Toast } from './components/Toast'
import { SobreContent } from './components/windows/SobreContent'
import { FormacoesContent } from './components/windows/FormacoesContent'
import { ProjetosContent } from './components/windows/ProjetosContent'
import { ContatosContent } from './components/windows/ContatosContent'
import { ExperienciasContent } from './components/windows/ExperienciasContent'
import { SolitaireGame } from './components/windows/SolitaireGame'

const DESKTOP_ICONS = [
  { id: 'janela-sobre', icon: 'visuais/168.png', alt: 'Sobre', label: 'Sobre mim' },
  { id: 'janela-formações', icon: 'visuais/livro.png', alt: 'Formações', label: 'Formações' },
  { id: 'janela-projetos', icon: 'visuais/218.png', alt: 'Projetos', label: 'Projetos' },
  { id: 'janela-contatos', icon: 'visuais/120.png', alt: 'Contatos', label: 'Contatos' },
  { id: 'janela-experiencias', icon: 'visuais/098.png', alt: 'Experiências', label: 'Experiências' },
]

export default function App() {
  const zIndexCounterRef = useRef(500)
  const toastTimerRef = useRef(null)

  const [openWindows, setOpenWindows] = useState({})
  const [anchorRects, setAnchorRects] = useState({})
  const [openTriggers, setOpenTriggers] = useState({})
  const [zIndices, setZIndices] = useState({
    'chat-msn-flutuante': 500,
  })

  const [toast, setToast] = useState({ message: '', visible: false })

  const bringToFront = useCallback((id) => {
    zIndexCounterRef.current += 1
    const nextZ = zIndexCounterRef.current
    setZIndices((prev) => ({ ...prev, [id]: nextZ }))
  }, [])

  const handleOpenWindow = useCallback(
    (id, iconElement) => {
      if (openWindows[id]) {
        setOpenWindows((prev) => ({ ...prev, [id]: false }))
        return
      }

      if (iconElement) {
        const rect = iconElement.getBoundingClientRect()
        setAnchorRects((rects) => ({ ...rects, [id]: rect }))
      }
      setOpenWindows((prev) => ({ ...prev, [id]: true }))
      setOpenTriggers((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
      bringToFront(id)
    },
    [openWindows, bringToFront]
  )

  const handleCloseWindow = useCallback((id) => {
    setOpenWindows((prev) => ({ ...prev, [id]: false }))
  }, [])

  const showToast = useCallback((message) => {
    setToast({ message, visible: true })
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }))
    }, 2500)
  }, [])

  const handleCopyEmail = useCallback(
    (evento) => {
      evento.preventDefault()
      const email = 'gabriel.dahlem@gmail.com'

      navigator.clipboard
        .writeText(email)
        .then(() => {
          showToast('E-mail copiado: ' + email)
        })
        .catch(() => {
          showToast('Não foi possível copiar o e-mail')
        })
    },
    [showToast]
  )

  return (
    <>
      <BackgroundScene />
      <div id="desktop">
        {DESKTOP_ICONS.map((item) => (
          <DesktopIcon
            key={item.id}
            id={item.id}
            icon={item.icon}
            alt={item.alt}
            label={item.label}
            onOpen={handleOpenWindow}
          />
        ))}
      </div>

      <AeroWindow
        id="janela-sobre"
        title="Sobre mim"
        icon="visuais/168.png"
        isOpen={Boolean(openWindows['janela-sobre'])}
        anchorRect={anchorRects['janela-sobre']}
        openTrigger={openTriggers['janela-sobre']}
        zIndex={zIndices['janela-sobre'] || 500}
        bodyClassName="sobre-card"
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <SobreContent />
      </AeroWindow>

      <AeroWindow
        id="janela-formações"
        title="Formações"
        icon="visuais/livro.png"
        isOpen={Boolean(openWindows['janela-formações'])}
        anchorRect={anchorRects['janela-formações']}
        openTrigger={openTriggers['janela-formações']}
        zIndex={zIndices['janela-formações'] || 500}
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <FormacoesContent />
      </AeroWindow>

      <AeroWindow
        id="janela-projetos"
        title="Projetos"
        icon="visuais/218.png"
        isOpen={Boolean(openWindows['janela-projetos'])}
        anchorRect={anchorRects['janela-projetos']}
        openTrigger={openTriggers['janela-projetos']}
        zIndex={zIndices['janela-projetos'] || 500}
        defaultPosition={{ top: 100, left: 150 }}
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <ProjetosContent />
      </AeroWindow>

      <AeroWindow
        id="janela-contatos"
        title="Contatos"
        icon="visuais/120.png"
        isOpen={Boolean(openWindows['janela-contatos'])}
        anchorRect={anchorRects['janela-contatos']}
        openTrigger={openTriggers['janela-contatos']}
        zIndex={zIndices['janela-contatos'] || 500}
        defaultPosition={{ top: 500, left: 150 }}
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <ContatosContent onCopyEmail={handleCopyEmail} />
      </AeroWindow>

      <AeroWindow
        id="janela-experiencias"
        title="Experiências"
        icon="visuais/098.png"
        isOpen={Boolean(openWindows['janela-experiencias'])}
        anchorRect={anchorRects['janela-experiencias']}
        openTrigger={openTriggers['janela-experiencias']}
        zIndex={zIndices['janela-experiencias'] || 500}
        defaultPosition={{ top: 100, left: 150 }}
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <ExperienciasContent />
      </AeroWindow>

      <AeroWindow
        id="janela-solitaire"
        title="Paciência — Solitaire"
        icon="visuais/218.png"
        isOpen={Boolean(openWindows['janela-solitaire'])}
        anchorRect={anchorRects['janela-solitaire']}
        openTrigger={openTriggers['janela-solitaire']}
        zIndex={zIndices['janela-solitaire'] || 500}
        defaultPosition={{ top: 40, left: 24 }}
        windowClassName="solitaire-window"
        onClose={handleCloseWindow}
        onFocus={bringToFront}
      >
        <SolitaireGame />
      </AeroWindow>

      <MsnChat
        zIndex={zIndices['chat-msn-flutuante'] || 500}
        onFocus={() => bringToFront('chat-msn-flutuante')}
        onOpenGames={() => handleOpenWindow('janela-solitaire')}
      />

      <Toast message={toast.message} visible={toast.visible} />
    </>
  )
}
