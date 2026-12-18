import { useEffect, useRef, useState } from 'react'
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

export function MsnChat({ zIndex, onFocus }) {
  const containerRef = useRef(null)
  const chatScrollRef = useRef(null)
  const dragOffsetRef = useRef({ x: 0, y: 0 })
  const nextIdRef = useRef(DISCUSSION.length)
  const replyTimersRef = useRef([])

  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [statusText, setStatusText] = useState(
    'Last message received at 5:27 PM on 2/23/2006'
  )
  const [isWizzing, setIsWizzing] = useState(false)

  // Schedule timed initial MSN messages
  useEffect(() => {
    const timers = []
    let totalDelay = 0

    DISCUSSION.forEach((item, index) => {
      totalDelay += item.delay
      const timerId = window.setTimeout(() => {
        if (item.isWizz) {
          setIsWizzing(true)
          const wizzTimer = window.setTimeout(() => setIsWizzing(false), 500)
          timers.push(wizzTimer)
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
  }, [])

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
      className="chat-msn-flutuante"
      style={style}
      onMouseDown={onFocus}
    >
      <div className="chat-msn-drag-handle" onMouseDown={handleDragStart} />
      <div className="chat-wrapper">
        <div className={`chat${isWizzing ? ' wizz' : ''}`}>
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
            <button type="submit" className="msn-send-btn">
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
