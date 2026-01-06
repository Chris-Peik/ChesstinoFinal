import { ChessInstance, Move } from "chess.js";

// Valores de las piezas
const PIECE_VALUES: Record<string, number> = {
    p: 100, // peón
    n: 320, // caballo
    b: 330, // alfil
    r: 500, // torre
    q: 900, // reina
    k: 20000, // rey
};

// Tablas de posición para las piezas (desde perspectiva de blancas)
// Valores más altos = mejores posiciones
const PIECE_SQUARE_TABLES: Record<string, number[]> = {
    p: [
        0, 0, 0, 0, 0, 0, 0, 0,
        50, 50, 50, 50, 50, 50, 50, 50,
        10, 10, 20, 30, 30, 20, 10, 10,
        5, 5, 10, 25, 25, 10, 5, 5,
        0, 0, 0, 20, 20, 0, 0, 0,
        5, -5, -10, 0, 0, -10, -5, 5,
        5, 10, 10, -20, -20, 10, 10, 5,
        0, 0, 0, 0, 0, 0, 0, 0,
    ],
    n: [
        -50, -40, -30, -30, -30, -30, -40, -50,
        -40, -20, 0, 0, 0, 0, -20, -40,
        -30, 0, 10, 15, 15, 10, 0, -30,
        -30, 5, 15, 20, 20, 15, 5, -30,
        -30, 0, 15, 20, 20, 15, 0, -30,
        -30, 5, 10, 15, 15, 10, 5, -30,
        -40, -20, 0, 5, 5, 0, -20, -40,
        -50, -40, -30, -30, -30, -30, -40, -50,
    ],
    b: [
        -20, -10, -10, -10, -10, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 10, 10, 5, 0, -10,
        -10, 5, 5, 10, 10, 5, 5, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 10, 10, 10, 10, 10, 10, -10,
        -10, 5, 0, 0, 0, 0, 5, -10,
        -20, -10, -10, -10, -10, -10, -10, -20,
    ],
    r: [
        0, 0, 0, 0, 0, 0, 0, 0,
        5, 10, 10, 10, 10, 10, 10, 5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        0, 0, 0, 5, 5, 0, 0, 0,
    ],
    q: [
        -20, -10, -10, -5, -5, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 5, 5, 5, 0, -10,
        -5, 0, 5, 5, 5, 5, 0, -5,
        0, 0, 5, 5, 5, 5, 0, -5,
        -10, 5, 5, 5, 5, 5, 0, -10,
        -10, 0, 5, 0, 0, 0, 0, -10,
        -20, -10, -10, -5, -5, -10, -10, -20,
    ],
    k: [
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -20, -30, -30, -40, -40, -30, -30, -20,
        -10, -20, -20, -20, -20, -20, -20, -10,
        20, 20, 0, 0, 0, 0, 20, 20,
        20, 30, 10, 0, 0, 10, 30, 20,
    ],
};

class AIEngine {
    private maxDepth: number;

    constructor(depth: number = 3) {
        this.maxDepth = depth;
    }

    /**
     * Encuentra el mejor movimiento para la posición actual
     */
    public getBestMove(chess: ChessInstance): Move | null {
        const isMaximizing = chess.turn() === "b"; // La IA juega con negras por defecto
        let bestMove: Move | null = null;
        let bestValue = isMaximizing ? -Infinity : Infinity;

        const possibleMoves = chess.moves({ verbose: true });

        // Barajar movimientos para agregar variedad
        this.shuffleArray(possibleMoves);

        for (const move of possibleMoves) {
            chess.move(move);
            const value = this.minimax(
                chess,
                this.maxDepth - 1,
                -Infinity,
                Infinity,
                !isMaximizing
            );
            chess.undo();

            if (isMaximizing) {
                if (value > bestValue) {
                    bestValue = value;
                    bestMove = move;
                }
            } else {
                if (value < bestValue) {
                    bestValue = value;
                    bestMove = move;
                }
            }
        }

        return bestMove;
    }

    /**
     * Algoritmo Minimax con poda alfa-beta
     */
    private minimax(
        chess: ChessInstance,
        depth: number,
        alpha: number,
        beta: number,
        isMaximizing: boolean
    ): number {
        if (depth === 0 || chess.game_over()) {
            return this.evaluatePosition(chess);
        }

        const possibleMoves = chess.moves({ verbose: true });

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of possibleMoves) {
                chess.move(move);
                const evaluation = this.minimax(chess, depth - 1, alpha, beta, false);
                chess.undo();
                maxEval = Math.max(maxEval, evaluation);
                alpha = Math.max(alpha, evaluation);
                if (beta <= alpha) {
                    break; // Poda beta
                }
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of possibleMoves) {
                chess.move(move);
                const evaluation = this.minimax(chess, depth - 1, alpha, beta, true);
                chess.undo();
                minEval = Math.min(minEval, evaluation);
                beta = Math.min(beta, evaluation);
                if (beta <= alpha) {
                    break; // Poda alfa
                }
            }
            return minEval;
        }
    }

    /**
     * Evalúa la posición del tablero
     * Positivo = ventaja para negras (IA)
     * Negativo = ventaja para blancas (jugador)
     */
    private evaluatePosition(chess: ChessInstance): number {
        if (chess.in_checkmate()) {
            return chess.turn() === "w" ? 100000 : -100000;
        }

        if (chess.in_draw() || chess.in_stalemate() || chess.in_threefold_repetition()) {
            return 0;
        }

        let score = 0;
        const board = chess.board();

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece) {
                    const pieceValue = this.getPieceValue(piece, row, col);
                    score += piece.color === "b" ? pieceValue : -pieceValue;
                }
            }
        }

        return score;
    }

    /**
     * Obtiene el valor de una pieza incluyendo su posición
     */
    private getPieceValue(
        piece: { type: string; color: string },
        row: number,
        col: number
    ): number {
        const baseValue = PIECE_VALUES[piece.type] || 0;
        const positionValue = this.getPiecePositionValue(piece, row, col);
        return baseValue + positionValue;
    }

    /**
     * Obtiene el valor posicional de una pieza
     */
    private getPiecePositionValue(
        piece: { type: string; color: string },
        row: number,
        col: number
    ): number {
        const table = PIECE_SQUARE_TABLES[piece.type];
        if (!table) return 0;

        // Para piezas negras, invertir la tabla
        const index =
            piece.color === "w" ? row * 8 + col : (7 - row) * 8 + col;

        return table[index] || 0;
    }

    /**
     * Mezcla un array (Fisher-Yates shuffle)
     */
    private shuffleArray<T>(array: T[]): void {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

export default AIEngine;
