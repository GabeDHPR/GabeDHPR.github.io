const PROJETOS = [
  {
    nome: 'verificador-fraude',
    url: 'https://github.com/leowrm/verificador-fraude',
    descricao:
      'Programa desenvolvido para identificar mensagens fradulentas (phishing) feito durante minha residência no instituto ELDORADO.',
  },
  {
    nome: 'atividade-gastos',
    url: 'https://github.com/GabeDHPR/atividade-gastos',
    descricao:
      'Programa para gerenciar gastos e despesas pessoais feito durante minha residência no instituto ELDORADO.',
  },
  {
    nome: 'portfolio-frutiger-aero',
    url: 'https://github.com/GabeDHPR/portfolio-frutiger-aero',
    descricao:
      'Portfólio desenvolvido com o estilo Frutiger Aero durante minha residência no instituto ELDORADO.',
  },
]

export function ProjetosContent() {
  return (
    <div className="projetos-lista">
      {PROJETOS.map((projeto) => (
        <div key={projeto.nome} className="projeto-card">
          <a
            href={projeto.url}
            target="_blank"
            rel="noopener noreferrer"
            className="projeto-link"
          >
            <img src="visuais/github.png" alt="GitHub" className="projeto-icone" />
            <span className="projeto-nome">{projeto.nome}</span>
          </a>
          <p className="projeto-descricao">{projeto.descricao}</p>
        </div>
      ))}
    </div>
  )
}
