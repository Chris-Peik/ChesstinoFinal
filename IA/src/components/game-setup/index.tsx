import React, { useState } from "react";
import "./game-setup.scss";
import { PlayerColor } from "../../lib/types";

type Props = {
    onStart: (playerColor: PlayerColor) => void;
};

function GameSetup({ onStart }: Props): JSX.Element {
    const [selectedColor, setSelectedColor] = useState<PlayerColor>("white");

    const handleStart = () => {
        onStart(selectedColor);
    };

    return (
        <div className="game-setup-overlay">
            <div className="game-setup">
                <h1>Ajedrez vs Computadora</h1>
                <p>Selecciona tu color</p>

                <div className="color-selector">
                    <button
                        className={`color-btn white ${selectedColor === "white" ? "selected" : ""
                            }`}
                        onClick={() => setSelectedColor("white")}
                    >
                        <div className="color-preview white-preview"></div>
                        <span>Blancas</span>
                    </button>

                    <button
                        className={`color-btn black ${selectedColor === "black" ? "selected" : ""
                            }`}
                        onClick={() => setSelectedColor("black")}
                    >
                        <div className="color-preview black-preview"></div>
                        <span>Negras</span>
                    </button>

                    <button
                        className={`color-btn random ${selectedColor === "random" ? "selected" : ""
                            }`}
                        onClick={() => setSelectedColor("random")}
                    >
                        <div className="color-preview random-preview">
                            <div className="half white-half"></div>
                            <div className="half black-half"></div>
                        </div>
                        <span>Al Azar</span>
                    </button>
                </div>

                <button className="start-btn" onClick={handleStart}>
                    Comenzar Partida
                </button>
            </div>
        </div>
    );
}

export default GameSetup;
