export function ExperienciasContent() {
  return (
    <div className="experiencia-card">
      <div className="experiencia-logos">
        <img src="visuais/eldorado-logo.png" alt="Logo Eldorado" className="experiencia-logo" />
        <span className="experiencia-separador">+</span>
        <img src="visuais/petrobras-logo.png" alt="Logo Petrobras" className="experiencia-logo" />
      </div>
      <div className="experiencia-conteudo">
        <h3 className="experiencia-titulo">Residência FULLSTACK 5.0</h3>
        <p className="experiencia-resumo">
          Programa de formação em desenvolvimento full stack, com foco em práticas modernas e
          alinhamento ao mercado de trabalho.
        </p>
        <p>
          <a
            href="https://www.eldorado.org.br"
            className="experiencia-instituicao"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instituto Eldorado
          </a>
        </p>
        <p className="experiencia-empresa">Em parceria com Petrobras</p>
        <p className="experiencia-periodo">2025</p>
      </div>
    </div>
  )
}
