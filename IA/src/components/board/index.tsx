import React, { useState, useEffect } from "react";
import { Chessboard, Square } from "react-chessboard";
import { Chess } from "chess.js";
import GameSession from "../../lib/session";
import { useInitialEffect } from "../../lib/utils";
import chessAPI, { MoveAnalysis, GhostMoveResponse, PredictionResponse } from "../../lib/chess-api";
import "./board.scss";

type Props = {
  game: GameSession;
};

function Board({ game }: Props): JSX.Element {
  const [position, setPosition] = useState<string>(game.getPosition());
  const [chessboardSize, setChessboardSize] = useState<number | undefined>(
    undefined
  );
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Square[]>([]);
  const [moveAnalysis, setMoveAnalysis] = useState<MoveAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);

  // Estados para panel lateral
  const [ghostMove, setGhostMove] = useState<GhostMoveResponse | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [enemyArrow, setEnemyArrow] = useState<[Square, Square] | null>(null);

  // Calcular tamaño del tablero basado en width y height disponibles


  // ... (código existente hasta useEffect de hover)

  // Efecto para obtener la predicción del movimiento enemigo al hacer hover
  useEffect(() => {
    let isCancelled = false;

    const fetchEnemyResponse = async () => {
      if (!hoveredSquare || !selectedSquare) {
        setEnemyArrow(null);
        return;
      }

      // Buscar el movimiento que corresponde a este hover
      // Nota: hoveredSquare es el destino (to)
      const moves = getSelectedPieceMoves();
      const move = moves.find(m => m.to === hoveredSquare);

      if (move) {
        // Simular el movimiento para obtener el nuevo FEN
        const tempChess = new Chess(game.getPosition());
        try {
          tempChess.move({ from: selectedSquare, to: hoveredSquare });
          const nextFen = tempChess.fen();

          // Consultar a la API cuál sería la respuesta del enemigo
          const response = await chessAPI.getGhostMove(nextFen);

          if (!isCancelled && response && response.movimientoUsuario) {
            // La API devuelve el mejor movimiento para el turno actual (que ahora es el enemigo)
            const enemyMove = response.movimientoUsuario;
            // Necesitamos convertir SAN a from/to si no vienen
            // Pero la API analyze-moves devuelve from/to? getGhostMove devuelve MoveAnalysis
            // Revisar si MoveAnalysis tiene from/to garantizados o calcularlos

            if (enemyMove.from && enemyMove.to) {
              setEnemyArrow([enemyMove.from as Square, enemyMove.to as Square]);
            } else {
              // Si no vienen from/to, calcularlos usando tempChess (que ya tiene el movimiento hecho)
              const enemyMoveObj = tempChess.move(enemyMove.san); // Simular movimiento enemigo para obtener coords
              if (enemyMoveObj) {
                setEnemyArrow([enemyMoveObj.from as Square, enemyMoveObj.to as Square]);
              }
            }
          }
        } catch (e) {
          console.error("Error calculando respuesta enemiga:", e);
        }
      } else {
        setEnemyArrow(null);
      }
    };

    // Debounce pequeño o llamada directa? Llamada directa pero con flag de cancel
    fetchEnemyResponse();

    return () => {
      isCancelled = true;
      setEnemyArrow(null); // Limpiar al salir o cambiar
    };
  }, [hoveredSquare, selectedSquare, game]);

  // Calcular tamaño del tablero basado en width y height disponibles
  const calculateBoardSize = () => {
    const display = document.getElementById("container") as HTMLElement;
    if (display) {
      const width = display.offsetWidth;
      const height = display.offsetHeight;

      // Dejar espacio para el header y márgenes
      // Si estamos en móvil (width < 1000), el layout es columna, así que restamos espacio vertical
      // Si estamos en desktop, es fila, restamos espacio horizontal para panel

      let availableSize;
      if (width <= 1000) {
        availableSize = Math.min(width - 40, height - 350); // 350px aprox para header + panel
      } else {
        availableSize = Math.min(width - 400, height - 150); // 400px para panel, 150px header
      }

      setChessboardSize(Math.max(300, availableSize));
    }
  };

  // Observers
  useInitialEffect(() => {
    game.onBoardChange((position) => {
      console.log(game.timer);
      setPosition(position);
      // Limpiar selección cuando cambia la posición
      setSelectedSquare(null);
      setLegalMoves([]);
      setMoveAnalysis([]);

      // Actualizar datos del panel
      updatePanelData();
    });
  });

  // Actualizar datos del panel (predicción y sugerencia)
  const updatePanelData = React.useCallback(async () => {
    const currentFEN = game.getPosition();

    // 1. Obtener predicción de la posición actual
    try {
      const pred = await chessAPI.predict(currentFEN);
      setPrediction(pred);
    } catch (error) {
      console.error("Error obteniendo predicción:", error);
    }

    // 2. Obtener sugerencia si es turno del jugador
    const currentTurn = game.getOrientation();
    if (currentTurn === game.playerColor && !game.isGameOver()) {
      try {
        const suggestion = await chessAPI.getGhostMove(currentFEN);
        setGhostMove(suggestion);
      } catch (error) {
        console.error("Error obteniendo sugerencia:", error);
      }
    } else {
      setGhostMove(null);
    }
  }, [game]);

  // Actualizar al inicio
  useEffect(() => {
    updatePanelData();
    calculateBoardSize();
    window.addEventListener("resize", calculateBoardSize);
    return () => window.removeEventListener("resize", calculateBoardSize);
  }, [updatePanelData]);

  // Obtener movimientos legales para una casilla
  const getLegalMoves = (square: Square): Square[] => {
    const moves = game.chess.moves({ square, verbose: true });
    return moves.map((move) => move.to as Square);
  };

  // Analizar movimientos con la API
  const analyzeLegalMoves = async () => {
    setIsAnalyzing(true);
    const currentFEN = game.getPosition();
    try {
      const analysis = await chessAPI.analyzeMoves(currentFEN);
      if (analysis) {
        console.log("📊 Análisis completo:", analysis.movimientos);
        setMoveAnalysis(analysis.movimientos);
      }
    } catch (error) {
      console.error("Error analizando movimientos:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Obtener movimientos analizados para la pieza seleccionada
  const getSelectedPieceMoves = () => {
    if (!selectedSquare || moveAnalysis.length === 0) return [];

    // Obtener movimientos legales de la pieza seleccionada
    const legalMovesForPiece = game.chess.moves({ square: selectedSquare, verbose: true });

    // Mapear con el análisis
    const analyzedMoves = legalMovesForPiece
      .map(move => {
        const analysis = moveAnalysis.find(m => m.san === move.san);
        return {
          san: move.san,
          from: move.from,
          to: move.to,
          probability: analysis ? analysis.probVictoria : 0
        };
      })
      .sort((a, b) => b.probability - a.probability); // Ordenar por probabilidad descendente

    return analyzedMoves;
  };

  // Manejar click en casilla
  const onSquareClick = async (square: Square) => {
    if (game.isGameOver()) return;
    const currentTurn = game.getOrientation();
    if (currentTurn !== game.playerColor) return;

    if (selectedSquare) {
      const moved = game.move({ from: selectedSquare, to: square });
      if (moved) {
        setSelectedSquare(null);
        setLegalMoves([]);
        setMoveAnalysis([]); // Limpiar análisis al mover
      } else {
        const piece = game.chess.get(square);
        if (piece && piece.color === game.chess.turn()) {
          setSelectedSquare(square);
          const moves = getLegalMoves(square);
          setLegalMoves(moves);
          if (moves.length > 0) await analyzeLegalMoves();
        } else {
          setSelectedSquare(null);
          setLegalMoves([]);
          setMoveAnalysis([]);
        }
      }
    } else {
      const piece = game.chess.get(square);
      if (piece && piece.color === game.chess.turn()) {
        setSelectedSquare(square);
        const moves = getLegalMoves(square);
        setLegalMoves(moves);
        if (moves.length > 0) await analyzeLegalMoves();
      }
    }
  };

  const onDrop = (from: Square, to: Square) => {
    setSelectedSquare(null);
    setLegalMoves([]);
    setMoveAnalysis([]);
    if (game.isGameOver()) return false;
    const currentTurn = game.getOrientation();
    if (currentTurn !== game.playerColor) return false;
    return !!game.move({ from, to });
  };

  // Helpers para visualización
  const getProbabilityForMove = (fromSquare: Square, toSquare: Square): number | null => {
    if (moveAnalysis.length === 0) return null;
    const move = moveAnalysis.find((m) => {
      const tempMove = game.chess.move({ from: fromSquare, to: toSquare });
      if (tempMove) {
        const san = tempMove.san;
        game.chess.undo();
        return m.san === san;
      }
      return false;
    });
    return move ? move.probVictoria : null;
  };

  const parseGhostMove = (): { from: Square; to: Square } | null => {
    if (!ghostMove) return null;
    const san = ghostMove.movimientoUsuario.san;
    const moves = game.chess.moves({ verbose: true });
    const move = moves.find((m) => m.san === san);
    return move ? { from: move.from as Square, to: move.to as Square } : null;
  };

  const getSquareStyles = () => {
    const styles: { [square: string]: React.CSSProperties } = {};

    if (ghostMove && !selectedSquare) {
      const suggestion = parseGhostMove();
      if (suggestion) {
        styles[suggestion.from] = {
          backgroundColor: "rgba(0, 255, 100, 0.6)",
          boxShadow: "inset 0 0 20px rgba(0, 255, 100, 0.8), 0 0 20px rgba(0, 255, 100, 0.5)",
        };
        styles[suggestion.to] = {
          background: "radial-gradient(circle, rgba(0, 255, 100, 0.7) 35%, transparent 35%)",
          boxShadow: "0 0 15px rgba(0, 255, 100, 0.6)",
        };
      }
    }

    if (selectedSquare) {
      styles[selectedSquare] = {
        backgroundColor: "rgba(255, 255, 0, 0.5)",
        boxShadow: "inset 0 0 15px rgba(255, 255, 0, 0.7)",
      };
    }

    legalMoves.forEach((square) => {
      if (!selectedSquare) return;
      const probability = getProbabilityForMove(selectedSquare, square);

      // Resaltar en verde si es la casilla sobre la que está el mouse
      const isHovered = hoveredSquare === square;

      if (probability !== null) {
        const hue = probability * 120;
        const color = `hsl(${hue}, 80%, 50%)`;

        styles[square] = {
          // Mantener siempre el círculo de probabilidad
          background: `radial-gradient(circle, ${color}80 25%, transparent 25%)`,
          borderRadius: "50%",
          // Si hover, agregar glow verde alrededor y borde sutil
          boxShadow: isHovered
            ? "inset 0 0 20px rgba(0, 255, 100, 0.6), 0 0 15px rgba(0, 255, 100, 0.8)"
            : undefined,
          // Cambiar cursor
          cursor: "pointer"
        };
      } else {
        styles[square] = {
          background: "radial-gradient(circle, rgba(0, 212, 255, 0.3) 25%, transparent 25%)",
          borderRadius: "50%",
          boxShadow: isHovered
            ? "inset 0 0 20px rgba(0, 255, 100, 0.6), 0 0 15px rgba(0, 255, 100, 0.8)"
            : undefined,
          cursor: "pointer"
        };
      }
    });

    return styles;
  };

  // Handlers oficiales de react-chessboard para hover
  const onMouseOverSquare = (square: Square) => {
    // Solo resaltar si es un movimiento legal de la pieza seleccionada
    if (selectedSquare && legalMoves.includes(square)) {
      setHoveredSquare(square);
    }
  };

  const onMouseOutSquare = (square: Square) => {
    // Siempre resetear cuando sale del mouse
    setHoveredSquare(null);
  };

  const onPieceDragBegin = (piece: string, square: Square) => {
    // Al empezar a arrastrar, tratarlo como si se hubiera seleccionado la pieza
    const chessPiece = game.chess.get(square);
    if (chessPiece && chessPiece.color === game.chess.turn()) {
      setSelectedSquare(square);
      const moves = getLegalMoves(square);
      setLegalMoves(moves);
      if (moves.length > 0) analyzeLegalMoves();
    }
  };

  // Render helpers
  const getPlayerWinProb = () => {
    if (!prediction) return 0;
    return game.playerColor === 'white' ? prediction.probVictoriaBlancas : prediction.probVictoriaNegras;
  };

  const getPredictionClass = (prob: number) => {
    if (prob >= 0.6) return 'favorable';
    if (prob <= 0.4) return 'unfavorable';
    return 'neutral';
  };

  const playerProb = getPlayerWinProb();

  return (
    <div className="board-container" data-testid="board">
      <div className="board">
        {isAnalyzing && (
          <div className="analyzing-overlay">
            <div className="analyzing-spinner"></div>
            <p>Analizando...</p>
          </div>
        )}

        <Chessboard
          animationDuration={200}
          boardOrientation={game.playerColor}
          boardWidth={chessboardSize}
          position={position}
          onPieceDrop={onDrop}
          onSquareClick={onSquareClick}
          onMouseOverSquare={onMouseOverSquare}
          onMouseOutSquare={onMouseOutSquare}
          onPieceDragBegin={onPieceDragBegin}
          customSquareStyles={getSquareStyles()}
          customArrows={enemyArrow ? [enemyArrow] : []}
          customArrowColor="rgba(255, 0, 0, 0.8)"
          customBoardStyle={{
            borderRadius: "4px",
            boxShadow: "0 5px 15px rgba(0, 0, 0, 0.5)",
          }}
        />
      </div>

      {/* Panel lateral fijo */}
      <div className="info-panel">
        {/* Sección de Predicción */}
        <div className="panel-section">
          <div className="section-title">🔮 Predicción IA</div>
          <div className="prediction-card">
            {prediction ? (
              <>
                <div className="prediction-label">Victoria {game.playerColor === 'white' ? 'Blancas' : 'Negras'}</div>
                <div className={`win-probability ${getPredictionClass(playerProb)}`}>
                  {(playerProb * 100).toFixed(1)}%
                </div>
                <div className="suggestion-bar">
                  <div
                    className="suggestion-bar-fill"
                    style={{
                      width: `${playerProb * 100}%`,
                      backgroundColor: `hsl(${playerProb * 120}, 70%, 50%)`
                    }}
                  ></div>
                </div>
              </>
            ) : (
              <p style={{ color: '#aaa', fontStyle: 'italic', fontSize: '14px' }}>
                {isAnalyzing ? "Calculando..." : "Esperando movimiento..."}
              </p>
            )}
          </div>
        </div>

        {/* Sección de Sugerencia */}
        {game.getOrientation() === game.playerColor && !game.isGameOver() && !selectedSquare && (
          <div className="panel-section">
            <div className="section-title">💡 Sugerencia</div>
            {ghostMove ? (
              <>
                <div className="suggestion-move">{ghostMove.movimientoUsuario.san}</div>
                <div className="suggestion-prob">
                  Confianza: {(ghostMove.movimientoUsuario.probVictoria * 100).toFixed(1)}%
                </div>
              </>
            ) : (
              <div className="suggestion-loading">
                <div className="mini-spinner"></div>
                <p>Analizando jugada...</p>
              </div>
            )}
          </div>
        )}

        {/* Sección de Análisis de Movimientos de Pieza Seleccionada */}
        {selectedSquare && (
          <div className="panel-section">
            <div className="section-title">📊 Análisis de {selectedSquare.toUpperCase()}</div>
            {isAnalyzing ? (
              <div className="suggestion-loading">
                <div className="mini-spinner"></div>
                <p>Analizando...</p>
              </div>
            ) : (
              <div className="moves-analysis">
                {getSelectedPieceMoves().length > 0 ? (
                  getSelectedPieceMoves().map((move, index) => {
                    const probability = move.probability;
                    const hue = probability * 120; // 0 = rojo, 120 = verde
                    const color = `hsl(${hue}, 70%, 50%)`;
                    const barClass = probability >= 0.6 ? 'favorable' : probability <= 0.4 ? 'unfavorable' : 'neutral';

                    // Verificar si este movimiento es el sugerido (ghost move)
                    const isGhostMove = ghostMove && ghostMove.movimientoUsuario.san === move.san;

                    // Verificar si el mouse está sobre la casilla destino de este movimiento
                    const isHovered = hoveredSquare === move.to;

                    return (
                      <div
                        key={index}
                        className={`move-item ${isGhostMove ? 'suggested' : ''} ${isHovered ? 'hovered' : ''}`}
                        title={isGhostMove ? '💡 Movimiento sugerido' : ''}
                      >
                        <div className="move-header">
                          <span className="move-notation">
                            {isGhostMove && '💡 '}{move.san}
                          </span>
                          <span className={`move-probability ${barClass}`}>
                            {(probability * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="move-bar">
                          <div
                            className="move-bar-fill"
                            style={{
                              width: `${probability * 100}%`,
                              backgroundColor: color
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ color: '#aaa', fontSize: '12px', textAlign: 'center' }}>
                    No hay análisis disponible
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Board;
