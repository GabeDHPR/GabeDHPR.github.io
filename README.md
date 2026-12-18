<div align="center">

<samp>✦ UM PORTFÓLIO COM UM PÉ NO FUTURO E OUTRO NA NOSTALGIA ✦</samp>

# Gabe's Frutiger Aero Portfolio

Uma experiência interativa inspirada no visual otimista do Windows 7 e na estética **Frutiger Aero** — céu, natureza, vidro e um toque de MSN.

<br />

### 🌐 O SITE ESTÁ PUBLICADO

## [gabedhpr.github.io ↗](https://gabedhpr.github.io)

<a href="https://github.com/GabeDHPR/GabeDHPR.github.io/actions/workflows/deploy.yml">
  <img src="https://img.shields.io/github/actions/workflow/status/GabeDHPR/GabeDHPR.github.io/deploy.yml?style=flat-square&label=deploy&logo=github" alt="Status do deploy no GitHub Actions" />
</a>
<img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=20232A" alt="React 19" />
<img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />

</div>

---

## ✧ Sobre

Este projeto transforma meu portfólio em uma pequena área de trabalho virtual. Os ícones abrem janelas com informações sobre mim, minha formação, experiências, projetos e contatos — tudo em uma interface inspirada nos sistemas clássicos da Microsoft.

## ✧ Explore

- **Cenário vivo:** assets em camadas reagem ao movimento do mouse com parallax; a árvore acompanha o movimento de forma sutil.
- **Luz e atmosfera:** raios de luz GPU completam o fundo inspirado na estética Frutiger Aero.
- **Janelas interativas:** navegue pelo conteúdo em janelas no estilo Aero Glass.
- **Chat retrô:** conversa inspirada no MSN, com efeito de *nudge* e som. No computador ela já aparece aberta; no celular, começa em uma bolha com o ícone do MSN.
- **Paciência:** um jogo de cartas acessível pela opção “Jogos” do chat.
- **Responsivo:** layout adaptado para telas menores, com controles confortáveis para toque.

## ✧ Tecnologias

`React` · `Vite` · `CSS` · `Canvas 2D` · `shaders`

## ✧ Rodar localmente

Use [Node.js 22](https://nodejs.org/), a mesma versão usada no workflow de deploy.

```bash
git clone https://github.com/GabeDHPR/GabeDHPR.github.io.git
cd GabeDHPR.github.io
npm ci
npm run dev
```

Para gerar e visualizar a versão de produção:

```bash
npm run build
npm run preview
```

## ✧ Publicação

O site é publicado pelo **GitHub Pages**. O workflow em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) compila o projeto e faz o deploy automaticamente quando há um push para `main`; também pode ser iniciado manualmente pelo GitHub Actions.

> **Acesse a versão publicada:** [https://gabedhpr.github.io](https://gabedhpr.github.io)

---

<div align="center">
  <sub>Feito por Gabriel Dahlem Pereira · Canoas, RS</sub>
</div>
