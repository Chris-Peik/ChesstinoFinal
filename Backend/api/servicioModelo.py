"""
Servicio del Modelo - Carga y usa el modelo entrenado
"""
import joblib
import numpy as np
import chess
import os
import sys

# Importar vectorizador
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from vectorizadorTablero import fenAVector


class ServicioModelo:
    """Servicio para cargar y usar el modelo de predicción"""
    
    def __init__(self, rutaModelo='modeloAjedrez.joblib'):
        """
        Inicializa el servicio cargando el modelo
        
        Args:
            rutaModelo (str): Ruta al archivo del modelo
        """
        self.modelo = None
        self.rutaModelo = rutaModelo
        self.cargarModelo()
    
    def cargarModelo(self):
        """Carga el modelo desde disco"""
        rutaCompleta = os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            self.rutaModelo
        )
        
        if not os.path.exists(rutaCompleta):
            raise FileNotFoundError(f"No se encontró el modelo en: {rutaCompleta}")
        
        print(f"📦 Cargando modelo desde: {rutaCompleta}")
        self.modelo = joblib.load(rutaCompleta)
        print(f"✅ Modelo cargado exitosamente")
    
    def predecir(self, fen):
        """
        Predice la probabilidad de victoria para las blancas
        
        Args:
            fen (str): Posición del tablero en formato FEN
            
        Returns:
            float: Probabilidad de victoria para blancas (0.0 a 1.0)
        """
        if self.modelo is None:
            raise RuntimeError("Modelo no cargado")
        
        # Convertir FEN a vector
        vector = fenAVector(fen)
        
        # Hacer predicción (reshape para una sola muestra)
        prediccion = self.modelo.predict(vector.reshape(1, -1))
        
        # Asegurar que esté en rango [0, 1]
        resultado = float(np.clip(prediccion[0], 0.0, 1.0))
        
        return resultado
    
    def analizarMovimientos(self, fen):
        """
        Analiza todos los movimientos legales y los ordena por probabilidad
        
        Args:
            fen (str): Posición actual del tablero
            
        Returns:
            list: Lista de diccionarios con movimientos y probabilidades
        """
        tablero = chess.Board(fen)
        
        if tablero.is_game_over():
            return []
        
        movimientos = []
        
        # Generar todos los movimientos legales
        for movimiento in tablero.legal_moves:
            # IMPORTANTE: Obtener SAN ANTES de hacer push
            sanNotacion = tablero.san(movimiento)
            
            # Hacer el movimiento temporalmente
            tablero.push(movimiento)
            
            # Obtener FEN de la nueva posición
            nuevoFen = tablero.fen()
            
            # Predecir probabilidad
            probBlancas = self.predecir(nuevoFen)
            
            # Si es turno de negras, invertir la probabilidad
            # (queremos la prob desde la perspectiva del jugador actual)
            turnoBlancas = fen.split()[1] == 'w'
            
            if turnoBlancas:
                probVictoria = probBlancas
            else:
                probVictoria = 1.0 - probBlancas
            
            movimientos.append({
                'movimiento': movimiento.uci(),
                'san': sanNotacion,
                'probVictoria': round(probVictoria, 4),
                'probBlancas': round(probBlancas, 4)
            })
            
            # Deshacer el movimiento
            tablero.pop()
        
        # Ordenar por probabilidad de victoria (descendente)
        movimientos.sort(key=lambda x: x['probVictoria'], reverse=True)
        
        return movimientos
    
    def analizarConFantasma(self, fen):
        """
        Analiza movimientos e incluye la mejor respuesta del oponente (fantasma)
        
        Args:
            fen (str): Posición actual
            
        Returns:
            dict: Mejor movimiento con su respuesta esperada
        """
        movimientos = self.analizarMovimientos(fen)
        
        if not movimientos:
            return None
        
        mejorMov = movimientos[0]
        
        # Hacer el mejor movimiento
        tablero = chess.Board(fen)
        tablero.push_uci(mejorMov['movimiento'])
        
        # Analizar respuestas del oponente
        respuestas = self.analizarMovimientos(tablero.fen())
        
        mejorRespuesta = respuestas[0] if respuestas else None
        
        return {
            'movimientoUsuario': mejorMov,
            'respuestaOponente': mejorRespuesta,
            'secuencia': [mejorMov['san'], mejorRespuesta['san'] if mejorRespuesta else None]
        }


# Instancia global del servicio (singleton)
_servicio = None

def obtenerServicio():
    """Obtiene la instancia del servicio (patrón singleton)"""
    global _servicio
    if _servicio is None:
        _servicio = ServicioModelo()
    return _servicio
