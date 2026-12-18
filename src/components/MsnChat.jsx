import { useCallback, useEffect, useRef, useState } from 'react'
import nudgeSound from '../assets/nudge.mp3'
import msnIcon from '../assets/msn icon.png'
import './MsnChat.css'

const DISCUSSION = [
  {
    name: 'Gabe',
    text: 'Opa, tudo certo?',
    delay: 3500,
    isWizz: false,
  },
  {
    name: 'Gabe',
    text: 'Esse aqui é meu portfólio virtual',
    delay: 1000,
    isWizz: false,
  },
  {
    name: 'Gabe',
    text: 'Se quiser ver as informações que procura só clicar nos icones!!',
    delay: 2500,
    isWizz: false,
  },
]

const AUTO_REPLY =
  'Isso aqui é só um chat para eu me apresentar, caso queira falar comigo basta ir nos contatos e espero sua mensagem :)'

const MSN_TOP_TOOLBAR_BUTTONS = [
  { id: 'invite', title: 'Convidar' },
  { id: 'send-file', title: 'Enviar arquivo' },
  { id: 'video', title: 'Chamada de vídeo' },
  { id: 'voice', title: 'Chamada de voz' },
  { id: 'activities', title: 'Atividades' },
  { id: 'games', title: 'Jogos' },
  { id: 'block', title: 'Bloquear' },
]

const MSN_MID_LEFT_BUTTONS = [
  { id: 'emoticons', title: 'Emoticons' },
  { id: 'wink', title: 'Winks' },
  { id: 'nudge', title: 'Chamar atenção' },
  { id: 'voice-clip', title: 'Clipe de voz' },
]

const MSN_MID_RIGHT_BUTTONS = [
  { id: 'font', title: 'Fonte' },
  { id: 'draw', title: 'Desenhar' },
  { id: 'bg', title: 'Plano de fundo' },
  { id: 'gift', title: 'Presente' },
]

const MSN_DECORATIVE_BUTTONS = [
  // Botão Search abaixo do Send
  { id: 'search', title: 'Pesquisar', style: { top: 414, left: 284, width: 73, height: 25 } },
  // Mini-botões ao lado da barra de status
  { id: 'handwriting', title: 'Escrita manual', style: { top: 457, left: 316, width: 20, height: 20 } },
  { id: 'text-mode', title: 'Texto', style: { top: 457, left: 337, width: 20, height: 20 } },
  // Controles dos avatares
  { id: 'avatar1-cam', title: 'Opções de exibição', style: { top: 192, right: 21, width: 97, height: 18 } },
  { id: 'avatar2-cam', title: 'Opções de exibição', style: { top: 457, right: 21, width: 97, height: 18 } },
]

function formatMsnTimestamp(date) {
  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const ampm = hours >= 12 ? 'pm' : 'am'
  hours = hours % 12 || 12

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ]
  const month = months[date.getMonth()]
  const day = date.getDate()
  const suffix =
    day % 10 === 1 && day !== 11
      ? 'st'
      : day % 10 === 2 && day !== 12
        ? 'nd'
        : day % 10 === 3 && day !== 13
          ? 'rd'
          : 'th'
  const year = date.getFullYear()

  return `Last message recieved at ${hours}:${minutes} ${ampm} on ${month} ${day}${suffix} ${year}`
}

export function MsnChat({ zIndex, onFocus, onOpenGames }) {
  const containerRef = useRef(null)
  const chatAnimationRef = useRef(null)
  const chatScrollRef = useRef(null)
  const nudgeAudioRef = useRef(null)
  const dragOffsetRef = useRef({ x: 0, y: 0 })
  const nextIdRef = useRef(DISCUSSION.length)
  const replyTimersRef = useRef([])

  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isOpen, setIsOpen] = useState(
    () => !window.matchMedia('(max-width: 760px)').matches
  )
  const [statusText, setStatusText] = useState(
    'Last message received at 5:27 PM on 2/23/2006'
  )

  const triggerNudge = useCallback(() => {
    const chat = chatAnimationRef.current
    if (chat) {
      chat.classList.remove('wizz')
      void chat.offsetWidth
      chat.classList.add('wizz')
    }

    const audio = nudgeAudioRef.current
    if (!audio) return

    audio.pause()
    audio.currentTime = 0
    audio.play().catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('Unable to play the MSN nudge sound', error)
      }
    })
  }, [])

  useEffect(() => {
    const audio = new Audio(nudgeSound)
    audio.preload = 'auto'
    nudgeAudioRef.current = audio

    return () => {
      audio.pause()
      nudgeAudioRef.current = null
    }
  }, [])

  // Schedule timed initial MSN messages
  useEffect(() => {
    const timers = []
    let totalDelay = 0

    DISCUSSION.forEach((item, index) => {
      totalDelay += item.delay
      const timerId = window.setTimeout(() => {
        if (item.isWizz) {
          triggerNudge()
        } else {
          setMessages((prev) => [...prev, { ...item, id: index }])
          if (item.name === 'Marthy') {
            setStatusText(`${item.name} is typing...`)
          } else {
            setStatusText(formatMsnTimestamp(new Date()))
          }
        }
      }, totalDelay)
      timers.push(timerId)
    })

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      replyTimersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [triggerNudge])

  // Auto-scroll chat container when messages update
  useEffect(() => {
    const el = chatScrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages])

  // Global mousemove/mouseup for dragging
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (evento) => {
      const el = containerRef.current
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

  const handleDragStart = (evento) => {
    const el = containerRef.current
    if (!el) return

    const retangulo = el.getBoundingClientRect()
    dragOffsetRef.current = {
      x: evento.clientX - retangulo.left,
      y: evento.clientY - retangulo.top,
    }

    setPosition({ left: retangulo.left, top: retangulo.top })
    setIsDragging(true)
    onFocus()
    evento.preventDefault()
  }

  const sendMessage = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return

    const userMsgId = nextIdRef.current++
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, name: 'Você', text: trimmed, isUser: true },
    ])
    setInputValue('')
    setStatusText('Gabe está digitando...')

    const replyTimer = window.setTimeout(() => {
      const replyId = nextIdRef.current++
      setMessages((prev) => [
        ...prev,
        { id: replyId, name: 'Gabe', text: AUTO_REPLY, isUser: false },
      ])
      setStatusText(formatMsnTimestamp(new Date()))
    }, 700)

    replyTimersRef.current.push(replyTimer)
  }

  const handleSubmit = (evento) => {
    evento.preventDefault()
    sendMessage()
  }

  const handleKeyDown = (evento) => {
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault()
      sendMessage()
    }
  }

  const handleOpenChat = () => {
    onFocus()
    setIsOpen(true)
  }

  const handleCloseChat = () => {
    setIsOpen(false)
    setPosition(null)
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        className="msn-chat-launcher"
        aria-label="Abrir conversa do MSN"
        title="Abrir conversa do MSN"
        onClick={handleOpenChat}
      >
        <img src={msnIcon} alt="" />
      </button>
    )
  }

  const style = {
    zIndex,
    ...(position
      ? {
          right: 'auto',
          bottom: 'auto',
          left: `${position.left}px`,
          top: `${position.top}px`,
        }
      : {}),
  }

  return (
    <div
      ref={containerRef}
      id="chat-msn-flutuante"
      className="chat-msn-flutuante is-open"
      style={style}
      onMouseDown={onFocus}
    >
      <div className="chat-msn-drag-handle" onMouseDown={handleDragStart} />
      <div className="chat-wrapper">
        <div
          ref={chatAnimationRef}
          className="chat"
          onAnimationEnd={(event) => {
            if (event.animationName === 'wizz') {
              event.currentTarget.classList.remove('wizz')
            }
          }}
        >
          <button
            type="button"
            className="msn-chat-close"
            aria-label="Minimizar conversa"
            title="Minimizar conversa"
            onClick={handleCloseChat}
          >
            ×
          </button>
          <div className="name">Gabe</div>
          <div className="status">procurando coisas novas | gabriel.dahlem@gmail.com</div>
          <div className="is-writting">{statusText}</div>
          <div className="avatar-1" />
          <div className="avatar-2" />
          <div ref={chatScrollRef} className="chat-container">
            <ul id="discussion">
              {messages.map((msg) => (
                <li
                  key={msg.id}
                  className={msg.isUser || msg.name === 'Marthy' ? 'one' : 'two'}
                >
                  <label>{msg.name} :</label>
                  <label>{msg.text}</label>
                </li>
              ))}
            </ul>
          </div>

          <form className="msn-input-form" onSubmit={handleSubmit}>
            <textarea
              className="msn-input"
              placeholder="Digite sua mensagem..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </form>

          <button
            type="button"
            className="msn-hotspot msn-send-hotspot"
            title="Enviar"
            aria-label="Enviar mensagem"
            style={{ top: 385, left: 284, width: 73, height: 25 }}
            onClick={sendMessage}
          />

          <div className="msn-top-toolbar">
            {MSN_TOP_TOOLBAR_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                className="msn-hotspot"
                title={btn.title}
                aria-label={btn.title}
                onClick={btn.id === 'games' ? onOpenGames : () => {}}
              />
            ))}
          </div>

          <div className="msn-mid-toolbar-left">
            {MSN_MID_LEFT_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                className="msn-hotspot"
                title={btn.title}
                aria-label={btn.title}
                onClick={btn.id === 'nudge' ? triggerNudge : () => {}}
              />
            ))}
          </div>

          <div className="msn-mid-toolbar-right">
            {MSN_MID_RIGHT_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                className="msn-hotspot"
                title={btn.title}
                aria-label={btn.title}
                onClick={() => {}}
              />
            ))}
          </div>

          {MSN_DECORATIVE_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className="msn-hotspot"
              title={btn.title}
              aria-label={btn.title}
              style={btn.style}
              onClick={() => {}}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
