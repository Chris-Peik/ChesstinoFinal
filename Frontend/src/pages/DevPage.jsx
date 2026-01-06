import { Box, Container, Paper, Typography, Button } from '@mui/material';
import { useState, useRef } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';

export default function DevPage() {
    /**
     * EJEMPLO: Jugar contra movimientos aleatorios (CPU)
     * 
     * useRef: Mantiene la instancia del juego de chess entre renders
     * - No causa re-renders cuando cambia
     * - Mantiene la referencia al mismo objeto del juego
     */
    const chessGameRef = useRef(new Chess());
    const chessGame = chessGameRef.current;

    /**
     * chessPosition: Estado que almacena la posición actual en formato FEN
     * - Cuando cambia, provoca un re-render del tablero
     * - FEN (Forsyth-Edwards Notation) es el formato estándar para representar posiciones de ajedrez
     */
    const [chessPosition, setChessPosition] = useState(chessGame.fen());

    // DEBUG: Verificar que el componente se renderiza y el estado inicial
    console.log('DevPage renderizado, posición:', chessPosition);

    /**
   * makeRandomMove: Función que hace que el CPU mueva de forma aleatoria
   * 
   * IMPORTANTE: Usamos chessGameRef.current directamente para evitar "stale closures"
   * - Sin esto, cuando setTimeout se ejecuta, podría usar una versión antigua del juego
   * - El ref siempre apunta a la instancia actual del juego
   * 
   * 1. Obtiene todos los movimientos posibles
   * 2. Verifica si el juego terminó
   * 3. Selecciona un movimiento aleatorio
   * 4. Ejecuta el movimiento
   * 5. Actualiza el estado de la posición
   */
    function makeRandomMove() {
        // USAR EL REF DIRECTAMENTE para evitar closures obsoletos
        const game = chessGameRef.current;

        // Obtener todos los movimientos legales posibles
        const possibleMoves = game.moves();

        // Salir si el juego ya terminó (jaque mate, ahogado, etc.)
        if (game.isGameOver()) {
            return;
        }

        // Seleccionar un movimiento aleatorio del array de movimientos posibles
        const randomMove =
            possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

        // Ejecutar el movimiento en el juego
        game.move(randomMove);

        // Actualizar el estado de la posición para re-renderizar el tablero
        setChessPosition(game.fen());
    }

    /**
   * onPieceDrop: Handler que se ejecuta cuando sueltas una pieza en el tablero
   * 
   * IMPORTANTE: Usamos chessGameRef.current para evitar "stale closures"
   * 
   * @param {Object} params - Parámetros del drop
   * @param {string} params.sourceSquare - Casilla de origen (ej: "e2")
   * @param {string|null} params.targetSquare - Casilla de destino (ej: "e4")
   * @returns {boolean} - true si el movimiento fue válido, false si no
   * 
   * Flujo:
   * 1. Verifica que targetSquare no sea null (podría ser null si se suelta fuera del tablero)
   * 2. Intenta hacer el movimiento con chess.js
   * 3. Si es válido: actualiza posición y después de 500ms el CPU mueve
   * 4. Si no es válido: retorna false (el tablero no cambiará)
   */
    function onPieceDrop({ sourceSquare, targetSquare }) {
        // USAR EL REF DIRECTAMENTE para evitar closures obsoletos
        const game = chessGameRef.current;

        // Verificar que no se haya soltado fuera del tablero
        if (!targetSquare) {
            return false;
        }

        // Intentar hacer el movimiento
        try {
            const move = game.move({
                from: sourceSquare,
                to: targetSquare,
                promotion: 'q', // Siempre promover a reina por simplicidad
            });

            // Si el movimiento no es válido, chess.js retorna null
            if (!move) {
                return false;
            }

            // Actualizar la posición para re-renderizar el tablero
            setChessPosition(game.fen());

            // Después de 500ms, el CPU hace su movimiento
            // Usamos una función flecha para que el timeout acceda al ref correctamente
            setTimeout(() => makeRandomMove(), 500);

            // Retornar true porque el movimiento fue exitoso
            return true;
        } catch (error) {
            // Si chess.js lanza error, el movimiento no era válido
            console.error('Error en movimiento:', error);
            return false;
        }
    }

    /**
     * resetGame: Reinicia el juego a la posición inicial
     */
    function resetGame() {
        chessGameRef.current = new Chess();
        setChessPosition(chessGameRef.current.fen());
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
                    🧪 Página de Pruebas
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    Ejemplo: Jugar contra movimientos aleatorios
                </Typography>
            </Box>

            {/* Sección del tablero de ajedrez */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                <Box sx={{ maxWidth: 800, width: '100%' }}>
                    <Paper elevation={3} sx={{ p: 3 }}>
                        <Typography variant="h5" gutterBottom>
                            Juega vs CPU (Movimientos Aleatorios)
                        </Typography>

                        <Box sx={{ maxWidth: 600, margin: '0 auto', mb: 2 }}>
                            {/* PASAR PROPS DIRECTAMENTE en lugar de usar objeto options */}
                            <Chessboard
                                position={chessPosition}
                                onPieceDrop={onPieceDrop}
                                id="play-vs-random"
                            />
                        </Box>

                        {/* Botón para reiniciar */}
                        <Box sx={{ textAlign: 'center', mt: 2 }}>
                            <Button variant="contained" onClick={resetGame}>
                                Reiniciar Juego
                            </Button>
                        </Box>

                        {/* Mostrar turno actual */}
                        <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
                            Turno: {chessGame.turn() === 'w' ? '⚪ Blancas (Tú)' : '⚫ Negras (CPU)'}
                        </Typography>

                        {/* Mostrar si el juego terminó */}
                        {chessGame.isGameOver() && (
                            <Typography variant="h6" color="primary" sx={{ mt: 2, textAlign: 'center' }}>
                                ¡Juego Terminado!
                                {chessGame.isCheckmate() && ' - Jaque Mate'}
                                {chessGame.isDraw() && ' - Empate'}
                            </Typography>
                        )}
                    </Paper>
                </Box>
            </Box>

            {/* Sección de información del entorno */}
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ maxWidth: 800, width: '100%' }}>
                    <Paper elevation={3} sx={{ p: 3 }}>
                        <Typography variant="h5" gutterBottom>
                            Información del entorno
                        </Typography>
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{
                                bgcolor: 'grey.100',
                                p: 2,
                                borderRadius: 1,
                                overflow: 'auto',
                            }}
                        >
                            {JSON.stringify(
                                {
                                    pathname: window.location.pathname,
                                    port: window.location.port,
                                    protocol: window.location.protocol,
                                    host: window.location.host,
                                },
                                null,
                                2
                            )}
                        </Typography>
                    </Paper>
                </Box>
            </Box>

            <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Acceso: <code>http://localhost:5173/dev</code>
                </Typography>
            </Box>
        </Container>
    );
}
