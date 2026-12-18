export function SobreContent() {
  return (
    <>
      <div className="sobre-conteudo-superior">
        <div className="sobre-textos-iniciais">
          <p className="sobre-texto">
            Me chamo <strong>Gabriel Dahlem Pereira</strong>, atualmente tenho 23 anos e moro em{' '}
            <strong>Canoas, RS</strong>. Sou um estudante na área da tecnologia mais especificamente{' '}
            <strong>TADS no IFRS</strong>.
          </p>
          <p className="sobre-texto">
            Adoro tecnologias retros e estilos que nos remetem ao passado, por isso criei esse site no
            estilo <strong>Frutiger Aero</strong> remetente à época do <strong>Windows 7</strong>, onde o
            futuro era visto de maneira utópica, conectando muito o visual tecnológico com o natural.
          </p>
        </div>
        <img src="visuais/gabriel-foto.png" alt="Gabriel" className="sobre-foto" />
      </div>
      <div className="sobre-conteudo-inferior">
        <p className="sobre-texto">
          Antes de vir para essa área eu era muito das artes, adoro designs e também dançar (inclusive
          fiz dança na <strong>UFRGS</strong> mas acabei desistindo e trocando para{' '}
          <strong>TADS no IFRS</strong>). Então já sabia que quando eu fizesse essa mudança de carreira
          eu iria ficar mais ligado na parte visual da tecnologia.
        </p>
        <p className="sobre-texto">
          Assim espero conseguir trazer a beleza de um visual bem feito com funcionalidade e interfaces
          intuitivas <span className="sobre-smile">:)</span>
        </p>
      </div>
    </>
  )
}
