"""
Vectorizador de Tablero - Convierte posiciones FEN a vectores numéricos
Usa One-Hot Encoding: 6 tipos de piezas × 2 colores × 64 casillas = 768 features
"""
import numpy as np
import chess

def fenAVector(fen):
    """
    Convierte una cadena FEN a un vector one-hot de 768 dimensiones
    
    Args:
        fen (str): Cadena FEN del tablero
        
    Returns:
        np.array: Vector de 768 elementos (one-hot encoded)
    """
    tablero = chess.Board(fen)
    vector = np.zeros(768, dtype=np.float32)
    
    # Mapeo de piezas a índices
    # Blancas: P=0, N=1, B=2, R=3, Q=4, K=5
    # Negras: p=6, n=7, b=8, r=9, q=10, k=11
    piezaAIndice = {
        'P': 0, 'N': 1, 'B': 2, 'R': 3, 'Q': 4, 'K': 5,
        'p': 6, 'n': 7, 'b': 8, 'r': 9, 'q': 10, 'k': 11
    }
    
    # Iterar sobre cada casilla del tablero
    for casilla in chess.SQUARES:
        pieza = tablero.piece_at(casilla)
        if pieza is not None:
            simbolo = pieza.symbol()
            indicePieza = piezaAIndice[simbolo]
            # Calcular índice en el vector: (tipo_pieza * 64) + casilla
            indiceVector = (indicePieza * 64) + casilla
            vector[indiceVector] = 1.0
    
    return vector


def vectorAFen(vector):
    """
    Convierte un vector one-hot de vuelta a FEN (para debugging)
    
    Args:
        vector (np.array): Vector de 768 elementos
        
    Returns:
        str: Cadena FEN aproximada (sin info de turnos/enroque)
    """
    tablero = chess.Board(None)  # Tablero vacío
    
    indicePiezas = ['P', 'N', 'B', 'R', 'Q', 'K', 'p', 'n', 'b', 'r', 'q', 'k']
    
    for i in range(768):
        if vector[i] == 1.0:
            tipoPieza = i // 64
            casilla = i % 64
            simbolo = indicePiezas[tipoPieza]
            pieza = chess.Piece.from_symbol(simbolo)
            tablero.set_piece_at(casilla, pieza)
    
    return tablero.fen()


if __name__ == "__main__":
    # Test del vectorizador
    fenInicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    print("FEN original:", fenInicial)
    
    vector = fenAVector(fenInicial)
    print(f"Vector shape: {vector.shape}")
    print(f"Piezas activas (sum): {vector.sum()}")  # Debería ser 32 (32 piezas)
    
    # Verificar que se puede reconstruir
    fenReconstruido = vectorAFen(vector)
    print("FEN reconstruido:", fenReconstruido.split()[0])  # Solo la parte del tablero
