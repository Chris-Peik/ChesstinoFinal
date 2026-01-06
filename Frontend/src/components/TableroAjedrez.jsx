import { Box } from '@mui/material';
import { Chessboard } from 'react-chessboard';

export default function TableroAjedrez({
    fen,
    onMovimiento,
    mejorMovimiento,
    fantasmaVisible
}) {
    function onPieceDrop(sourceSquare, targetSquare) {
        const move = {
            from: sourceSquare,
            to: targetSquare,
            promotion: 'q',
        };

        return onMovimiento(move);
    }

    // Estilos para resaltar el mejor movimiento
    const customSquareStyles = {};

    if (fantasmaVisible && mejorMovimiento?.movimiento) {
        const from = mejorMovimiento.movimiento.substring(0, 2);
        const to = mejorMovimiento.movimiento.substring(2, 4);

        customSquareStyles[from] = {
            background: 'radial-gradient(circle, rgba(25,118,210,0.5) 25%, transparent 25%)',
        };
        customSquareStyles[to] = {
            background: 'radial-gradient(circle, rgba(25,118,210,0.5) 85%, transparent 85%)',
        };
    }

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 600,
                margin: '0 auto',
            }}
        >
            <Chessboard
                position={fen}
                onPieceDrop={onPieceDrop}
                customSquareStyles={customSquareStyles}
                boardWidth={600}
                animationDuration={200}
                arePiecesDraggable={true}
                customBoardStyle={{
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                }}
            />
        </Box>
    );
}
