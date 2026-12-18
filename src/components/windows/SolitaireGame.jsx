import { useCallback, useRef, useState } from 'react'
import './SolitaireGame.css'

const SUITS = [
  { id: 'spades', symbol: '♠', color: 'black' },
  { id: 'hearts', symbol: '♥', color: 'red' },
  { id: 'diamonds', symbol: '♦', color: 'red' },
  { id: 'clubs', symbol: '♣', color: 'black' },
]

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

function createInitialGame() {
  const deck = []
  for (const suit of SUITS) {
    for (let i = 0; i < RANKS.length; i++) {
      deck.push({
        id: `${suit.id}-${RANKS[i]}`,
        suit: suit.id,
        symbol: suit.symbol,
        color: suit.color,
        rank: RANKS[i],
        value: i + 1,
        faceUp: false,
      })
    }
  }

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }

  const tableau = Array.from({ length: 7 }, () => [])
  let cursor = 0
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = { ...deck[cursor++], faceUp: row === col }
      tableau[col].push(card)
    }
  }

  const stock = deck.slice(cursor).map((c) => ({ ...c, faceUp: false }))

  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
    score: 0,
  }
}

function cloneState(state) {
  return {
    stock: state.stock.map((c) => ({ ...c })),
    waste: state.waste.map((c) => ({ ...c })),
    foundations: state.foundations.map((f) => f.map((c) => ({ ...c }))),
    tableau: state.tableau.map((col) => col.map((c) => ({ ...c }))),
    moves: state.moves,
    score: state.score,
  }
}

function canMoveToFoundation(card, foundationPile) {
  if (!card) return false
  if (foundationPile.length === 0) {
    return card.value === 1
  }
  const top = foundationPile[foundationPile.length - 1]
  return top.suit === card.suit && card.value === top.value + 1
}

function canMoveToTableau(card, targetCol) {
  if (!card) return false
  if (targetCol.length === 0) {
    return card.value === 13
  }
  const top = targetCol[targetCol.length - 1]
  return top.faceUp && top.color !== card.color && card.value === top.value - 1
}

export function SolitaireGame() {
  const [game, setGame] = useState(() => createInitialGame())
  const [history, setHistory] = useState([])
  const [selected, setSelected] = useState(null)
  const dragSourceRef = useRef(null)

  const totalFoundationCards = game.foundations.reduce((sum, f) => sum + f.length, 0)
  const hasWon = totalFoundationCards === 52

  const commitState = useCallback((nextState) => {
    setGame((prev) => {
      setHistory((h) => [...h.slice(-30), prev])
      return nextState
    })
    setSelected(null)
    dragSourceRef.current = null
  }, [])

  const handleNewGame = () => {
    setGame(createInitialGame())
    setHistory([])
    setSelected(null)
    dragSourceRef.current = null
  }

  const handleUndo = () => {
    if (history.length === 0) return
    const previous = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setGame(previous)
    setSelected(null)
  }

  const handleStockClick = () => {
    const next = cloneState(game)
    if (next.stock.length > 0) {
      const card = next.stock.pop()
      card.faceUp = true
      next.waste.push(card)
    } else if (next.waste.length > 0) {
      next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }))
      next.waste = []
      next.score = Math.max(0, next.score - 100)
    } else {
      return
    }
    next.moves += 1
    commitState(next)
  }

  const getMovingCards = (sel, state) => {
    if (!sel) return []
    if (sel.source === 'waste') {
      const top = state.waste[state.waste.length - 1]
      return top ? [top] : []
    }
    if (sel.source === 'foundation') {
      const pile = state.foundations[sel.index]
      const top = pile[pile.length - 1]
      return top ? [top] : []
    }
    if (sel.source === 'tableau') {
      return state.tableau[sel.index].slice(sel.cardIndex)
    }
    return []
  }

  const removeMovingCards = (sel, next) => {
    let flippedCard = false
    if (sel.source === 'waste') {
      next.waste.pop()
    } else if (sel.source === 'foundation') {
      next.foundations[sel.index].pop()
    } else if (sel.source === 'tableau') {
      const col = next.tableau[sel.index]
      col.splice(sel.cardIndex)
      if (col.length > 0 && !col[col.length - 1].faceUp) {
        col[col.length - 1].faceUp = true
        flippedCard = true
      }
    }
    return flippedCard
  }

  const tryMoveToFoundation = (sel, foundationIndex) => {
    if (!sel) return false
    const moving = getMovingCards(sel, game)
    if (moving.length !== 1) return false
    const card = moving[0]
    if (!canMoveToFoundation(card, game.foundations[foundationIndex])) return false

    const next = cloneState(game)
    const flipped = removeMovingCards(sel, next)
    next.foundations[foundationIndex].push({ ...card, faceUp: true })
    next.moves += 1
    if (sel.source !== 'foundation') {
      next.score += 10 + (flipped ? 5 : 0)
    }
    commitState(next)
    return true
  }

  const tryMoveToTableau = (sel, colIndex) => {
    if (!sel) return false
    if (sel.source === 'tableau' && sel.index === colIndex) return false
    const moving = getMovingCards(sel, game)
    if (moving.length === 0) return false
    if (!canMoveToTableau(moving[0], game.tableau[colIndex])) return false

    const next = cloneState(game)
    const flipped = removeMovingCards(sel, next)
    next.tableau[colIndex].push(...moving.map((c) => ({ ...c, faceUp: true })))
    next.moves += 1
    if (sel.source === 'waste') next.score += 5
    if (sel.source === 'foundation') next.score = Math.max(0, next.score - 15)
    if (flipped) next.score += 5
    commitState(next)
    return true
  }

  const autoMoveToFoundation = (sel) => {
    const moving = getMovingCards(sel, game)
    if (moving.length !== 1) return false
    for (let f = 0; f < 4; f++) {
      if (tryMoveToFoundation(sel, f)) return true
    }
    return false
  }

  const handleWasteClick = () => {
    if (game.waste.length === 0) return
    if (selected?.source === 'waste') {
      setSelected(null)
      return
    }
    setSelected({ source: 'waste' })
  }

  const handleWasteDoubleClick = () => {
    if (game.waste.length === 0) return
    autoMoveToFoundation({ source: 'waste' })
  }

  const handleFoundationClick = (fIndex) => {
    if (selected && tryMoveToFoundation(selected, fIndex)) return
    if (game.foundations[fIndex].length > 0) {
      if (selected?.source === 'foundation' && selected.index === fIndex) {
        setSelected(null)
      } else {
        setSelected({ source: 'foundation', index: fIndex })
      }
    }
  }

  const handleTableauClick = (colIndex, cardIndex) => {
    const col = game.tableau[colIndex]
    const clickedCard = cardIndex !== undefined ? col[cardIndex] : null

    if (selected) {
      if (
        selected.source === 'tableau' &&
        selected.index === colIndex &&
        selected.cardIndex === cardIndex
      ) {
        setSelected(null)
        return
      }
      if (tryMoveToTableau(selected, colIndex)) return
    }

    if (clickedCard && clickedCard.faceUp) {
      setSelected({ source: 'tableau', index: colIndex, cardIndex })
    } else {
      setSelected(null)
    }
  }

  const handleTableauDoubleClick = (colIndex, cardIndex) => {
    const col = game.tableau[colIndex]
    if (cardIndex !== col.length - 1) return
    autoMoveToFoundation({ source: 'tableau', index: colIndex, cardIndex })
  }

  const handleDragStart = (e, sel) => {
    dragSourceRef.current = sel
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', 'solitaire-card')
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDropOnFoundation = (e, fIndex) => {
    e.preventDefault()
    const sel = dragSourceRef.current
    dragSourceRef.current = null
    if (sel) tryMoveToFoundation(sel, fIndex)
  }

  const handleDropOnTableau = (e, colIndex) => {
    e.preventDefault()
    const sel = dragSourceRef.current
    dragSourceRef.current = null
    if (sel) tryMoveToTableau(sel, colIndex)
  }

  const wasteTop = game.waste[game.waste.length - 1]

  return (
    <div className="solitaire-board">
      <div className="solitaire-topbar">
        <div className="solitaire-actions">
          <button type="button" className="solitaire-btn" onClick={handleNewGame}>
            Novo Jogo
          </button>
          <button
            type="button"
            className="solitaire-btn"
            onClick={handleUndo}
            disabled={history.length === 0}
          >
            Desfazer
          </button>
        </div>
        <div className="solitaire-stats">
          <span>Pontos: {game.score}</span>
          <span>Jogadas: {game.moves}</span>
          <span>Fundações: {totalFoundationCards}/52</span>
        </div>
      </div>

      {hasWon && (
        <div className="solitaire-win-banner">
          Parabéns! Você venceu a Paciência com {game.score} pontos em {game.moves} jogadas!
        </div>
      )}

      <div className="solitaire-top-row">
        <div className="solitaire-stock-waste">
          <div
            className="solitaire-slot solitaire-stock"
            onClick={handleStockClick}
            title={game.stock.length > 0 ? 'Comprar carta' : 'Reciclar monte'}
          >
            {game.stock.length > 0 ? (
              <div className="solitaire-card face-down" />
            ) : (
              <span>↻</span>
            )}
          </div>

          <div
            className="solitaire-slot"
            onClick={handleWasteClick}
            onDoubleClick={handleWasteDoubleClick}
          >
            {wasteTop && (
              <CardView
                card={wasteTop}
                isSelected={selected?.source === 'waste'}
                onDragStart={(e) => handleDragStart(e, { source: 'waste' })}
              />
            )}
          </div>
        </div>

        <div className="solitaire-foundations">
          {game.foundations.map((pile, fIndex) => {
            const top = pile[pile.length - 1]
            const suitInfo = SUITS[fIndex]
            return (
              <div
                key={suitInfo.id}
                className={`solitaire-slot${suitInfo.color === 'red' ? ' suit-red' : ''}`}
                onClick={() => handleFoundationClick(fIndex)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDropOnFoundation(e, fIndex)}
              >
                {top ? (
                  <CardView
                    card={top}
                    isSelected={
                      selected?.source === 'foundation' && selected.index === fIndex
                    }
                    onDragStart={(e) =>
                      handleDragStart(e, { source: 'foundation', index: fIndex })
                    }
                  />
                ) : (
                  <span>{suitInfo.symbol}</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="solitaire-tableau">
        {game.tableau.map((col, colIndex) => (
          <div
            key={colIndex}
            className="solitaire-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDropOnTableau(e, colIndex)}
          >
            {col.length === 0 ? (
              <div
                className="solitaire-slot"
                onClick={() => handleTableauClick(colIndex)}
              >
                <span>K</span>
              </div>
            ) : (
              col.map((card, cardIndex) => {
                const isSelected =
                  selected?.source === 'tableau' &&
                  selected.index === colIndex &&
                  cardIndex >= selected.cardIndex

                return (
                  <div
                    key={card.id}
                    className="solitaire-tableau-card"
                    style={{ top: `${cardIndex * 22}px`, zIndex: cardIndex + 1 }}
                    onClick={() => handleTableauClick(colIndex, cardIndex)}
                    onDoubleClick={() => handleTableauDoubleClick(colIndex, cardIndex)}
                  >
                    <CardView
                      card={card}
                      isSelected={isSelected}
                      onDragStart={
                        card.faceUp
                          ? (e) =>
                              handleDragStart(e, {
                                source: 'tableau',
                                index: colIndex,
                                cardIndex,
                              })
                          : undefined
                      }
                    />
                  </div>
                )
              })
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function CardView({ card, isSelected, onDragStart }) {
  if (!card.faceUp) {
    return <div className="solitaire-card face-down" />
  }

  return (
    <div
      className={`solitaire-card face-up ${card.color}${isSelected ? ' selected' : ''}`}
      draggable={Boolean(onDragStart)}
      onDragStart={onDragStart}
    >
      <div className="solitaire-card-corner">
        <span>{card.rank}</span>
        <span>{card.symbol}</span>
      </div>
      <div className="solitaire-card-center">{card.symbol}</div>
      <div className="solitaire-card-corner bottom">
        <span>{card.rank}</span>
        <span>{card.symbol}</span>
      </div>
    </div>
  )
}
