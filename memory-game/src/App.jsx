import { useState, useEffect } from "react";
import "./App.css";

const themes = {
  flags: ["🇮🇹","🇫🇷","🇩🇪","🇪🇸","🇮🇹","🇫🇷","🇩🇪","🇪🇸"],
  fruits: ["🍎","🍌","🍇","🍒","🍎","🍌","🍇","🍒"],
  animals: ["🐶","🐱","🐼","🦊","🐶","🐱","🐼","🦊"],
  shapes: ["⬛","⬜","🔺","🔵","⬛","⬜","🔺","🔵"],
  colors: ["red","blue","green","black","red","blue","green","black"]
};

export default function App() {
  const [theme, setTheme] = useState("flags");
  const [cards, setCards] = useState([]);

  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [lock, setLock] = useState(false);

  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);

  const [win, setWin] = useState(false);

  // TIMER
  useEffect(() => {
    let interval;
    if (running) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  // START GAME
  useEffect(() => {
    startGame(theme);
  }, [theme]);

  function startGame(selected) {
    const shuffled = [...themes[selected]]
      .sort(() => Math.random() - 0.5)
      .map((value, index) => ({
        id: index,
        value,
        flipped: false,
        matched: false
      }));

    setCards(shuffled);
    setFirst(null);
    setSecond(null);
    setLock(false);

    setScore(0);
    setMoves(0);
    setTime(0);
    setWin(false);
    setRunning(true);
  }

  function handleClick(card) {
    if (lock || card.flipped || card.matched) return;

    setCards(prev =>
      prev.map(c =>
        c.id === card.id ? { ...c, flipped: true } : c
      )
    );

    if (!first) {
      setFirst(card);
    } else {
      setSecond(card);
      setLock(true);
      setMoves(m => m + 1);
    }
  }

  useEffect(() => {
    if (!first || !second) return;

    if (first.value === second.value) {
      // MATCH
      setCards(prev =>
        prev.map(c =>
          c.value === first.value
            ? { ...c, matched: true }
            : c
        )
      );

      setScore(s => {
        const newScore = s + 1;

        if (newScore === cards.length / 2) {
          setRunning(false);
          setWin(true);
        }

        return newScore;
      });

      reset();

    } else {
      // NO MATCH
      setTimeout(() => {
        setCards(prev =>
          prev.map(c =>
            c.id === first.id || c.id === second.id
              ? { ...c, flipped: false }
              : c
          )
        );

        reset();
      }, 500);
    }
  }, [second]);

  function reset() {
    setFirst(null);
    setSecond(null);
    setLock(false);
  }

  function restartGame() {
    startGame(theme);
  }

  return (
    <div className="game-wrapper">

    <div className="container">
      <h1>Memory Game</h1>

      <div className="top">
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="flags">Steaguri</option>
          <option value="fruits">Fructe</option>
          <option value="animals">Animale</option>
          <option value="colors">Culori</option>
          <option value="shapes">Forme</option>
        </select>

        <button onClick={restartGame}>Restart</button>
      </div>

      <div className="stats">
        <p>Scor: {score}</p>
        <p>Mutări: {moves}</p>
        <p>Timp: {time}s</p>
      </div>

      {win && (
        <div className="win">
          <h2>Ai câștigat 🎉</h2>
          <p>Timp: {time}s</p>
          <p>Mutări: {moves}</p>
          <button onClick={restartGame}>Joacă din nou</button>
        </div>
      )}

      <div className="board">
        {cards.map(card => (
          <div
            key={card.id}
            className="card"
            onClick={() => handleClick(card)}
            style={{
              background:
                card.flipped || card.matched
                  ? theme === "colors"
                    ? card.value
                    : "#fff"
                  : "#e0e0e0",
              color: theme === "colors" ? "transparent" : "#333"
            }}
          >
            {theme !== "colors" && (card.flipped || card.matched) ? card.value : ""}
          </div>
        ))}
      </div>
    </div>
    </div>
  );

  
}