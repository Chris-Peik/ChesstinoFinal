import React, { useEffect, useState } from "react";
import Board from "./components/board";
import Controls from "./components/controls";
import GameSession from "./lib/session";
import "./components/board/board.scss";
import Header from "./components/header";
import GameSetup from "./components/game-setup";
import { PlayerColor } from "./lib/types";

function App() {
  const [game, setGame] = useState<GameSession>();
  const [showSetup, setShowSetup] = useState<boolean>(true);

  const handleStartGame = (playerColor: PlayerColor) => {
    setGame(new GameSession(playerColor, false));
    setShowSetup(false);
  };

  const handleNewGame = () => {
    // Limpiar localStorage y mostrar setup de nuevo
    localStorage.removeItem("gameSession");
    setGame(undefined);
    setShowSetup(true);
  };

  useEffect(() => {
    // Ya no auto-cargamos partidas guardadas
    // El jugador debe elegir explícitamente comenzar una nueva partida
  }, []);

  return (
    <div className="chess" id="container">
      {showSetup && <GameSetup onStart={handleStartGame} />}
      {game && (
        <>
          <Header game={game} />
          <Board game={game} />
          <Controls game={game} onNewGame={handleNewGame} />
        </>
      )}
    </div>
  );
}

export default App;
