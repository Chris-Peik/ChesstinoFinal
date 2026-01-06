import React from "react";
import GameSession from "../../lib/session";
import "./controls.scss";

type Props = {
  game: GameSession;
  onNewGame: () => void;
};

function Controls({ game, onNewGame }: Props): JSX.Element {
  return (
    <div className="controls" data-testid="controls">
      <button
        className="new-game-btn"
        onClick={onNewGame}
        title="Comenzar una nueva partida"
      >
        Nueva Partida
      </button>
      <button
        onClick={() => {
          game.reset();
        }}
        title="Reiniciar tablero"
      >
        Reiniciar
      </button>
      <button
        onClick={() => {
          game.undo();
        }}
        title="Deshacer"
      >
        {"<"}
      </button>
      <button
        onClick={() => {
          game.redo();
        }}
        title="Rehacer"
      >
        {">"}
      </button>
    </div>
  );
}

export default Controls;
