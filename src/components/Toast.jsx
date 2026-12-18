export function Toast({ message, visible }) {
  return (
    <div
      id="aviso-toast"
      className={`aviso-toast${visible ? ' mostrar' : ''}`}
    >
      {message}
    </div>
  )
}
