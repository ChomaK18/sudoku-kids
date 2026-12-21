import { useEffect, useState } from 'react'
import './App.css'

const PUZZLES = {
  4: { size: 4, boxRows: 2, boxCols: 2, label: '4 × 4', blanks: 6 },
  6: { size: 6, boxRows: 2, boxCols: 3, label: '6 × 6', blanks: 14 },
  9: { size: 9, boxRows: 3, boxCols: 3, label: '9 × 9', blanks: 36 },
}

const COLLECTIONS = {
  animals: {
    name: 'Zwierzątka',
    symbols: ['🐻', '🐰', '🦊', '🐸', '🐼', '🦁', '🐵', '🐧', '🐱'],
  },
  fruit: {
    name: 'Owoce',
    symbols: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍇', '🍓', '🍒', '🍉'],
  },
  space: {
    name: 'Kosmos',
    symbols: ['🌙', '⭐', '🪐', '☄️', '🚀', '👽', '🌍', '🌞', '🛸'],
  },
  shapes: {
    name: 'Kształty',
    symbols: ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠', '⭐', '💎', '❤️'],
  },
}

function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]
  }
  return shuffled
}

function shuffledIndexes(size, groupSize) {
  const groups = Array.from({ length: size / groupSize }, (_, index) => index)
  return shuffle(groups).flatMap((group) =>
    shuffle(Array.from({ length: groupSize }, (_, index) => group * groupSize + index)),
  )
}

function createPuzzle(variant, collection, mode) {
  const { size, boxRows, boxCols, blanks } = PUZZLES[variant]
  const rows = shuffledIndexes(size, boxRows)
  const columns = shuffledIndexes(size, boxCols)
  const availableSymbols =
    mode === 'numbers'
      ? Array.from({ length: size }, (_, index) => String(index + 1))
      : COLLECTIONS[collection].symbols
  const symbols = shuffle(availableSymbols.slice(0, size))
  const solution = rows.map((row) =>
    columns.map(
      (column) =>
        symbols[(row * boxCols + Math.floor(row / boxRows) + column) % size],
    ),
  )
  const board = solution.map((row) => [...row])
  const blankCells = shuffle(
    Array.from({ length: size * size }, (_, index) => index),
  ).slice(0, blanks)

  blankCells.forEach((index) => {
    board[Math.floor(index / size)][index % size] = ''
  })

  const givens = board.map((row) => row.map(Boolean))
  return { solution, board, givens }
}

function isValidSolution(board, boxRows, boxCols) {
  const size = board.length
  const hasEverySymbolOnce = (values) =>
    values.every(Boolean) && new Set(values).size === size

  for (let index = 0; index < size; index += 1) {
    if (
      !hasEverySymbolOnce(board[index]) ||
      !hasEverySymbolOnce(board.map((row) => row[index]))
    ) {
      return false
    }
  }

  for (let row = 0; row < size; row += boxRows) {
    for (let column = 0; column < size; column += boxCols) {
      const region = []
      for (let rowOffset = 0; rowOffset < boxRows; rowOffset += 1) {
        for (let columnOffset = 0; columnOffset < boxCols; columnOffset += 1) {
          region.push(board[row + rowOffset][column + columnOffset])
        }
      }
      if (!hasEverySymbolOnce(region)) return false
    }
  }

  return true
}

function App() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [variant, setVariant] = useState('4')
  const [collection, setCollection] = useState('animals')
  const [mode, setMode] = useState('pictures')
  const [activeVariant, setActiveVariant] = useState('4')
  const [activeCollection, setActiveCollection] = useState('animals')
  const [activeMode, setActiveMode] = useState('pictures')
  const [highlightConflicts, setHighlightConflicts] = useState(false)
  const [game, setGame] = useState(() => createPuzzle('4', 'animals', 'pictures'))
  const [selected, setSelected] = useState(null)
  const [highlightedCells, setHighlightedCells] = useState([])
  const [message, setMessage] = useState('Wybierz puste pole i znajdź pasujący element!')
  const [complete, setComplete] = useState(false)

  const { size, boxRows, boxCols, label } = PUZZLES[activeVariant]
  const symbols =
    activeMode === 'numbers'
      ? Array.from({ length: size }, (_, index) => String(index + 1))
      : COLLECTIONS[activeCollection].symbols.slice(0, size)
  const filledCount = game.board.flat().filter(Boolean).length

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setInstallPrompt(event)
    }

    function handleAppInstalled() {
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function installApp() {
    if (!installPrompt) return
    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
      setInstallPrompt(null)
    } catch (error) {
      console.error('Nie udało się otworzyć instalatora aplikacji:', error)
    }
  }

  function startGame() {
    setGame(createPuzzle(variant, collection, mode))
    setActiveVariant(variant)
    setActiveCollection(collection)
    setActiveMode(mode)
    setSelected(null)
    setHighlightedCells([])
    setComplete(false)
    setMessage('Wybierz puste pole i znajdź pasujący element!')
  }

  function chooseCell(row, column) {
    if (game.givens[row][column] || complete) return
    setSelected([row, column])
    setHighlightedCells([])
    setMessage(
      game.board[row][column]
        ? 'Możesz zmienić ten element.'
        : `Świetnie! ${activeMode === 'numbers' ? 'Która cyfra' : 'Który obrazek'} tu pasuje?`,
    )
  }

  function placeSymbol(symbol) {
    if (!selected || complete) return
    const [row, column] = selected
    const conflicts =
      game.board[row].some((value, index) => index !== column && value === symbol) ||
      game.board.some((line, index) => index !== row && line[column] === symbol) ||
      game.board.some((line, rowIndex) =>
        line.some((value, columnIndex) =>
          (rowIndex !== row || columnIndex !== column) &&
          Math.floor(rowIndex / boxRows) === Math.floor(row / boxRows) &&
          Math.floor(columnIndex / boxCols) === Math.floor(column / boxCols) &&
          value === symbol,
        ),
      )

    if (conflicts) {
      if (highlightConflicts) {
        const matchingCells = []
        game.board[row].forEach((value, columnIndex) => {
          if (columnIndex !== column && value === symbol) {
            matchingCells.push(row * size + columnIndex)
          }
        })
        game.board.forEach((line, rowIndex) => {
          if (rowIndex !== row && line[column] === symbol) {
            matchingCells.push(rowIndex * size + column)
          }
        })
        game.board.forEach((line, rowIndex) => {
          line.forEach((value, columnIndex) => {
            const isSameCell = rowIndex === row && columnIndex === column
            const isSameRegion =
              Math.floor(rowIndex / boxRows) === Math.floor(row / boxRows) &&
              Math.floor(columnIndex / boxCols) === Math.floor(column / boxCols)
            if (!isSameCell && isSameRegion && value === symbol) {
              matchingCells.push(rowIndex * size + columnIndex)
            }
          })
        })
        setHighlightedCells(matchingCells)
      } else {
        setHighlightedCells([])
      }
      setMessage('Ten element jest już w tym rzędzie, kolumnie lub kwadracie. Wybierz inny!')
      return
    }

    const board = game.board.map((line) => [...line])
    board[row][column] = symbol
    setGame({ ...game, board })
    setSelected(null)
    setHighlightedCells([])

    const isFull = board.every((line) => line.every(Boolean))
    if (isFull) {
      const isCorrect = isValidSolution(board, boxRows, boxCols)
      setComplete(isCorrect)
      setMessage(
        isCorrect
          ? 'Hurra! Udało Ci się rozwiązać całe sudoku! 🎉'
          : 'Prawie! Sprawdź obrazki i spróbuj jeszcze raz.',
      )
    } else {
      setMessage('Brawo! Teraz wybierz kolejne puste pole.')
    }
  }

  function clearCell() {
    if (!selected || complete) return
    const [row, column] = selected
    const board = game.board.map((line) => [...line])
    board[row][column] = ''
    setGame({ ...game, board })
    setHighlightedCells([])
    setMessage('Pole wyczyszczone. Spróbuj jeszcze raz!')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="Sudoku razem — strona główna">
          <span className="brand-mark" aria-hidden="true">🧩</span>
          <span>Sudoku razem</span>
        </a>
        <div className="topbar-actions">
          {installPrompt && (
            <button className="install-button" type="button" onClick={installApp}>
              <span aria-hidden="true">⬇</span> Zainstaluj
            </button>
          )}
          <span className="offline-badge"><span /> Gra offline</span>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-copy">
          <span className="eyebrow">ZABAWA DLA MAŁYCH ODKRYWCÓW</span>
          <h1 id="page-title">
            Ułóż {activeMode === 'numbers' ? 'cyfry' : 'obrazki'}<br />
            <span>na swoim miejscu!</span>
          </h1>
          <p>
            Każdy {activeMode === 'numbers' ? 'element' : 'obrazek'} może być tylko raz w rzędzie,
            kolumnie i kolorowym kwadracie.
          </p>
        </div>
        <div className="intro-art" aria-hidden="true">
          <span className="art-sun">☀️</span>
          <span className="art-cloud">☁️</span>
          <span className="art-rainbow">🌈</span>
          <span className="art-star">✦</span>
        </div>
      </section>

      <section className="game-layout" aria-label="Gra sudoku">
        <div className="board-card">
          <div className="board-heading">
            <div>
              <span className="section-kicker">TWOJA PLANSZA</span>
              <h2>Sudoku {label}</h2>
            </div>
            <button className="new-game-button" type="button" onClick={startGame}>
              <span aria-hidden="true">⟳</span> Nowa gra
            </button>
          </div>

          <div
            className={`sudoku-board size-${size}`}
            role="grid"
            aria-label={`Plansza sudoku ${label}`}
            style={{ '--grid-size': size }}
          >
            {game.board.map((row, rowIndex) =>
              row.map((value, columnIndex) => {
                const isSelected =
                  selected?.[0] === rowIndex && selected?.[1] === columnIndex
                const classes = [
                  'sudoku-cell',
                  rowIndex % boxRows === boxRows - 1 && rowIndex < size - 1 ? 'box-bottom' : '',
                  columnIndex % boxCols === boxCols - 1 && columnIndex < size - 1 ? 'box-right' : '',
                  value ? 'is-filled' : 'is-empty',
                  isSelected ? 'is-selected' : '',
                  highlightedCells.includes(rowIndex * size + columnIndex) ? 'is-conflict-highlight' : '',
                ].filter(Boolean).join(' ')

                return (
                  <button
                    className={classes}
                    type="button"
                    role="gridcell"
                    key={`${rowIndex}-${columnIndex}`}
                    aria-label={`Wiersz ${rowIndex + 1}, kolumna ${columnIndex + 1}${value ? `, ${value}` : ', puste pole'}${highlightedCells.includes(rowIndex * size + columnIndex) ? ', powtórzenie' : ''}`}
                    aria-selected={isSelected}
                    onClick={() => chooseCell(rowIndex, columnIndex)}
                    disabled={game.givens[rowIndex][columnIndex] || complete}
                  >
                    {value || (isSelected ? <span className="cell-hint">?</span> : '')}
                  </button>
                )
              }),
            )}
          </div>

          <div className={`game-message ${complete ? 'is-success' : ''}`} role="status" aria-live="polite">
            <span className="message-icon" aria-hidden="true">{complete ? '🌟' : '💡'}</span>
            <span>{message}</span>
          </div>

          <div className="progress-row">
            <span>Uzupełnione pola</span>
            <strong>{filledCount} <span>/ {size * size}</span></strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Uzupełnione pola"
            aria-valuenow={filledCount}
            aria-valuemin={0}
            aria-valuemax={size * size}
          >
            <span style={{ width: `${(filledCount / (size * size)) * 100}%` }} />
          </div>
        </div>

        <aside className="side-panel">
          <section className="picker-card" aria-labelledby="picker-heading">
            <span className="section-kicker">{activeMode === 'numbers' ? 'WYBIERZ CYFRĘ' : 'WYBIERZ OBRAZEK'}</span>
            <h2 id="picker-heading">{activeMode === 'numbers' ? 'Która cyfra?' : 'Co wstawimy?'}</h2>
            <p className="panel-description">
              Najpierw dotknij pustego pola na planszy.
            </p>
            <div className={`symbol-picker size-${size} ${activeMode === 'numbers' ? 'is-numeric' : ''}`} aria-label={activeMode === 'numbers' ? 'Dostępne cyfry' : 'Dostępne obrazki'}>
              {symbols.map((symbol, index) => (
                <button
                  type="button"
                  className="symbol-button"
                  key={symbol}
                  onClick={() => placeSymbol(symbol)}
                  disabled={!selected || complete}
                  aria-label={
                    activeMode === 'numbers'
                      ? `Wstaw cyfrę ${symbol}`
                      : `Wstaw ${COLLECTIONS[activeCollection].name.toLowerCase()} ${index + 1}: ${symbol}`
                  }
                  title={selected ? `Wstaw ${symbol}` : 'Najpierw wybierz pole'}
                >
                  {symbol}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="clear-button"
              onClick={clearCell}
              disabled={!selected || complete}
            >
              <span aria-hidden="true">↶</span> Wyczyść wybrane pole
            </button>
          </section>

          <details className="parent-settings">
            <summary><span aria-hidden="true">⚙️</span> Ustawienia dla rodzica</summary>
            <div className="settings-content">
              <label htmlFor="board-size">Rozmiar planszy</label>
              <select id="board-size" value={variant} onChange={(event) => setVariant(event.target.value)}>
                {Object.entries(PUZZLES).map(([key, puzzle]) => (
                  <option value={key} key={key}>{puzzle.label} — regiony {puzzle.boxRows} × {puzzle.boxCols}</option>
                ))}
              </select>

              <label htmlFor="input-mode">Elementy do uzupełniania</label>
              <select id="input-mode" value={mode} onChange={(event) => setMode(event.target.value)}>
                <option value="pictures">Obrazki</option>
                <option value="numbers">Cyfry</option>
              </select>

              <label className="settings-checkbox" htmlFor="highlight-conflicts">
                <input
                  id="highlight-conflicts"
                  type="checkbox"
                  checked={highlightConflicts}
                  onChange={(event) => {
                    setHighlightConflicts(event.target.checked)
                    if (!event.target.checked) setHighlightedCells([])
                  }}
                />
                <span>Podświetlaj powtórzenia w rzędzie, kolumnie i regionie</span>
              </label>
              <p className="settings-inline-note">
                Po błędnej próbie podświetli wybrane elementy powtarzające się w rzędzie, kolumnie lub regionie.
              </p>

              <label htmlFor="icon-collection">Zestaw obrazków</label>
              <select
                id="icon-collection"
                value={collection}
                onChange={(event) => setCollection(event.target.value)}
                disabled={mode === 'numbers'}
              >
                {Object.entries(COLLECTIONS).map(([key, item]) => (
                  <option value={key} key={key}>{item.name}</option>
                ))}
              </select>
              {mode === 'numbers' && <p className="settings-inline-note">W trybie cyfr kolekcja obrazków jest wyłączona.</p>}

              <button type="button" className="start-button" onClick={startGame}>
                Rozpocznij nową grę
              </button>
            </div>
            <p className="settings-note">Ustawienia zastosują się po rozpoczęciu nowej gry. Wskazówka: dla malucha zacznij od planszy 4 × 4.</p>
          </details>

          <div className="grownup-tip">
            <span aria-hidden="true">🌱</span>
            <p><strong>Mała podpowiedź</strong><br />Zacznijcie od najmniejszej planszy i wspólnie szukajcie brakujących obrazków.</p>
          </div>
        </aside>
      </section>
      <footer className="footer-note">Małe kroki, wielka frajda! <span aria-hidden="true">💛</span></footer>
    </main>
  )
}

export default App
