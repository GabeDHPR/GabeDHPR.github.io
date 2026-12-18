export function ContatosContent({ onCopyEmail }) {
  return (
    <div className="contatos-lista">
      <a className="contato-item" href="#copiar-email" onClick={onCopyEmail}>
        <img src="visuais/gmail.png" alt="Gmail" className="contato-icone" />
        <span className="contato-nome">Gmail</span>
      </a>
      <a
        href="https://github.com/GabeDHPR"
        className="contato-item"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src="visuais/github.png" alt="GitHub" className="contato-icone" />
        <span className="contato-nome">GitHub</span>
      </a>
      <a
        href="https://www.linkedin.com/in/gabrieldahlem/"
        className="contato-item"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src="visuais/linkedin.png" alt="LinkedIn" className="contato-icone" />
        <span className="contato-nome">LinkedIn</span>
      </a>
    </div>
  )
}
