import { useState, useLayoutEffect, useEffect } from "react";
import { Chessboard } from "react-chessboard";
import GameSession from "../lib/session";
import { useInitialEffect } from "../lib/utils";
import type { Square } from "chess.js";

type Props = {
    game: GameSession;
};

// Componente Board interno
function Board({ game }: Props) {
    const [position, setPosition] = useState<string>(game.getPosition());
    const [chessboardSize, setChessboardSize] = useState<number | undefined>(undefined);

    // Observers
    useInitialEffect(() => {
        game.onBoardChange((pos) => {
            setPosition(pos);
        });
    });

    // Chess resize
    useLayoutEffect(() => {
        function handleResize() {
            const display = document.getElementById("dev-container");
            if (display) {
                setChessboardSize(Math.min(720, display.offsetWidth - 40));
            }
        }

        window.addEventListener("resize", handleResize);
        handleResize();
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Functions
    const onDrop = (sourceSquare: Square, targetSquare: Square) => {
        if (!game.isGameOver()) {
            const result = game.move({ from: sourceSquare, to: targetSquare });
            return !!result;
        }
        return false;
    };

    return (
        <div className="board" data-testid="board" style={{ width: '100%', maxWidth: '720px' }}>
            <Chessboard
                id="GameSessionBoard"
                animationDuration={200}
                boardOrientation="white"
                boardWidth={chessboardSize}
                position={position}
                onPieceDrop={onDrop}
                customBoardStyle={{
                    borderRadius: "4px",
                    boxShadow: "0 5px 15px rgba(0, 0, 0, 0.5)",
                }}
            />
        </div>
    );
}

// Componente Principal DevPage que inicializa la sesión
export default function DevPage() {
    const [game, setGame] = useState<GameSession | undefined>();

    useEffect(() => {
        // Inicializar nueva sesión de juego
        setGame(new GameSession(true));
    }, []);

    return (
        <div id="dev-container" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '20px',
            width: '100%'
        }}>
            <h1>GameSession Architecture</h1>

            {game ? (
                <>
                    <div style={{ marginBottom: '10px' }}>
                        <button onClick={() => game.reset()} style={{ marginRight: '10px' }}>Reset Game</button>
                        <button onClick={() => game.undo()}>Undo</button>
                        <button onClick={() => game.redo()}>Redo</button>
                    </div>
                    <Board game={game} />
                </>
            ) : (
                <p>Cargando sesión...</p>
            )}
        </div>
    );
}
