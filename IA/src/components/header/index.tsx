import React, { useState } from "react";
import GameSession from "../../lib/session";
import { GameSessionTimer } from "../../lib/types";
import { secondsToTime, useInitialEffect } from "../../lib/utils";
import "./header.scss";

type Props = {
  game: GameSession;
};

function Header({ game }: Props) {
  const [gameOver, setGameOver] = useState<boolean>(game.isGameOver());
  const [time, setTime] = useState<GameSessionTimer>(game.timer);

  // Observers
  useInitialEffect(() => {
    game.onTimerChange((timer) => setTime(timer));
  });

  useInitialEffect(() => {
    game.onBoardChange(() => {
      setGameOver(game.isGameOver());
    });
  });

  const getTurnMessage = () => {
    if (gameOver) {
      const loser = game.getLoser();
      if (loser === "draw") {
        return "¡Empate!";
      }
      const isPlayerWinner = loser !== game.playerColor;
      return isPlayerWinner ? "¡Ganaste!" : "¡La IA ganó!";
    }

    const currentTurn = game.getOrientation();
    const isPlayerTurn = currentTurn === game.playerColor;
    return isPlayerTurn ? "Tu turno" : "Turno de la IA";
  };

  const getPlayerColorText = () => {
    return game.playerColor === "white" ? "Blancas" : "Negras";
  };

  return (
    <div className="header" data-testid="header">
      <h1>Ajedrez vs IA</h1>
      <div className="header-info">
        <h3>Juegas: {getPlayerColorText()}</h3>
        <h2>{getTurnMessage()}</h2>
        <h3>
          ⚪ {secondsToTime(time.white)} | ⚫ {secondsToTime(time.black)}
        </h3>
      </div>
    </div>
  );
}

export default Header;
