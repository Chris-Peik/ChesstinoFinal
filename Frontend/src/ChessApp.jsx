import { useState, useRef } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { Container, Paper, Typography, Button, Box } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export default function ChessApp() {
    // Usar ref para mantener el juego de chess
    const chessGameRef = useRef(new Chess());
    const chessGame = chessGameRef.current;

    // Estado para la posición y opciones de movimiento
    const [chessPosition, setChessPosition] = useState(chessGame.fen());
    const [moveFrom, setMoveFrom] = useState('');
    const [optionSquares, setOptionSquares] = useState({});

    // Obtener opciones de movimiento para una casilla
    function getMoveOptions(square) {
        const moves = chessGame.moves({
            square,
            verbose: true,
        });

        if (moves.length === 0) {
            setOptionSquares({});
            return false;
        }

        const newSquares = {};

        for (const move of moves) {
            newSquares[move.to] = {
                background:
                    chessGame.get(move.to) &&
                        chessGame.get(move.to)?.color !== chessGame.get(square)?.color
                        ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)'
                        : 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
                borderRadius: '50%',
            };
        }

        newSquares[square] = {
            background: 'rgba(255, 255, 0, 0.4)',
        };

        setOptionSquares(newSquares);
        return true;
    }

    // Manejar click en casilla
    function onSquareClick({ square, piece }) {
        // Pieza clickeada para mover
        if (!moveFrom && piece) {
            const hasMoveOptions = getMoveOptions(square);
            if (hasMoveOptions) {
                setMoveFrom(square);
            }
            return;
        }

        // Casilla clickeada para mover a ella
        const moves = chessGame.moves({
            square: moveFrom,
            verbose: true,
        });
        const foundMove = moves.find((m) => m.from === moveFrom && m.to === square);

        if (!foundMove) {
            const hasMoveOptions = getMoveOptions(square);
            setMoveFrom(hasMoveOptions ? square : '');
            return;
        }

        // Hacer el movimiento
        try {
            chessGame.move({
                from: moveFrom,
                to: square,
                promotion: 'q',
            });
        } catch {
            const hasMoveOptions = getMoveOptions(square);
            if (hasMoveOptions) {
                setMoveFrom(square);
            }
            return;
        }

        setChessPosition(chessGame.fen());
        setMoveFrom('');
        setOptionSquares({});
    }

    // Manejar arrastre de pieza
    function onPieceDrop({ sourceSquare, targetSquare }) {
        if (!targetSquare) {
            return false;
        }

        try {
            chessGame.move({
                from: sourceSquare,
                to: targetSquare,
                promotion: 'q',
            });

            setChessPosition(chessGame.fen());
            setMoveFrom('');
            setOptionSquares({});
            return true;
        } catch {
            return false;
        }
    }

    // Reiniciar juego
    function resetGame() {
        chessGameRef.current = new Chess();
        setChessPosition(chessGameRef.current.fen());
        setMoveFrom('');
        setOptionSquares({});
    }

    // Opciones del tablero
    const chessboardOptions = {
        onPieceDrop,
        onSquareClick,
        position: chessPosition,
        customSquareStyles: optionSquares,
        id: 'chess-board',
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
                    🧠 Agente de Ajedrez IA
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    Predicción de victorias con Redes Neuronales
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ maxWidth: 800, width: '100%' }}>
                    <Paper elevation={3} sx={{ p: 3 }}>
                        <Box sx={{ maxWidth: 600, margin: '0 auto' }}>
                            <Chessboard {...chessboardOptions} />
                        </Box>

                        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
                            <Button
                                variant="contained"
                                startIcon={<RestartAltIcon />}
                                onClick={resetGame}
                                size="large"
                            >
                                Reiniciar
                            </Button>
                        </Box>

                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary">
                                Turno: {chessGame.turn() === 'w' ? '⚪ Blancas' : '⚫ Negras'}
                            </Typography>
                        </Box>
                    </Paper>
                </Box>
            </Box>

            <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Click o arrastra las piezas para moverlas
                </Typography>
            </Box>
        </Container>
    );
}
