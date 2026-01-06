"""
Extractor de Features - Convierte partidas a datos de entrenamiento
Muestrea posiciones de cada partida y las vectoriza
"""
import pandas as pd
import numpy as np
import chess
import chess.pgn
from io import StringIO
import random
import os
import sys

# Importar el vectorizador
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from vectorizadorTablero import fenAVector


def extraerPosiciones(movimientos, resultado, numMuestras=5):
    """
    Extrae posiciones aleatorias de una partida
    
    Args:
        movimientos (str): Movimientos en formato PGN/UCI
        resultado (float): Resultado codificado (1.0, 0.5, 0.0)
        numMuestras (int): Número de posiciones a extraer
        
    Returns:
        list: Lista de tuplas (vector_fen, resultado)
    """
    try:
        tablero = chess.Board()
        posiciones = []
        
        # Parsear movimientos
        movs = movimientos.split()
        
        # Aplicar cada movimiento y guardar posiciones
        for mov in movs:
            try:
                tablero.push_san(mov)
                posiciones.append(tablero.fen())
            except:
                # Si falla SAN, intentar UCI
                try:
                    tablero.push_uci(mov)
                    posiciones.append(tablero.fen())
                except:
                    continue
        
        # Si la partida es muy corta, tomar todas las posiciones
        if len(posiciones) <= numMuestras:
            return [(fenAVector(fen), resultado) for fen in posiciones]
        
        # Muestreo aleatorio (evitar apertura y final)
        # Tomar posiciones del medio juego (entre 20% y 80% de la partida)
        inicio = max(5, int(len(posiciones) * 0.2))
        fin = min(len(posiciones) - 5, int(len(posiciones) * 0.8))
        
        if fin <= inicio:
            # Si el rango es muy pequeño, tomar posiciones aleatorias
            indices = random.sample(range(len(posiciones)), min(numMuestras, len(posiciones)))
        else:
            indices = random.sample(range(inicio, fin), min(numMuestras, fin - inicio))
        
        return [(fenAVector(posiciones[i]), resultado) for i in indices]
        
    except Exception as e:
        print(f"⚠️  Error procesando partida: {e}")
        return []


def extraerFeatures(archivoLimpio='datosLimpios.csv', archivoSalida='datosEntrenamiento.npz', 
                   muestrasPorPartida=5, maxPartidas=None):
    """
    Extrae features de todas las partidas limpias
    
    Args:
        archivoLimpio (str): CSV con partidas limpias
        archivoSalida (str): Archivo NPZ para guardar datos
        muestrasPorPartida (int): Posiciones a extraer por partida
        maxPartidas (int): Límite de partidas a procesar (None = todas)
    """
    print(f"📂 Cargando partidas limpias: {archivoLimpio}")
    df = pd.read_csv(archivoLimpio)
    
    if maxPartidas:
        df = df.head(maxPartidas)
        print(f"⚠️  Limitando a {maxPartidas} partidas para prueba")
    
    print(f"✅ {len(df)} partidas cargadas")
    
    X = []  # Features (vectores FEN)
    y = []  # Labels (resultados)
    
    print(f"\n🔄 Extrayendo features ({muestrasPorPartida} muestras por partida)...")
    
    for idx, fila in df.iterrows():
        if idx % 100 == 0:
            print(f"   Procesando partida {idx}/{len(df)}... ({len(X)} posiciones extraídas)")
        
        movimientos = fila['moves']
        resultado = fila['resultado']
        
        posiciones = extraerPosiciones(movimientos, resultado, muestrasPorPartida)
        
        for vector, res in posiciones:
            X.append(vector)
            y.append(res)
    
    # Convertir a arrays de NumPy
    X = np.array(X, dtype=np.float32)
    y = np.array(y, dtype=np.float32)
    
    print(f"\n📊 Estadísticas del dataset:")
    print(f"   Total de posiciones: {len(X)}")
    print(f"   Shape de X: {X.shape}")
    print(f"   Shape de y: {y.shape}")
    print(f"   Distribución de resultados:")
    print(f"      Blancas ganan (1.0): {(y == 1.0).sum()} ({(y == 1.0).sum()/len(y)*100:.1f}%)")
    print(f"      Empate (0.5): {(y == 0.5).sum()} ({(y == 0.5).sum()/len(y)*100:.1f}%)")
    print(f"      Negras ganan (0.0): {(y == 0.0).sum()} ({(y == 0.0).sum()/len(y)*100:.1f}%)")
    
    # Guardar en formato comprimido
    print(f"\n💾 Guardando datos en: {archivoSalida}")
    np.savez_compressed(archivoSalida, X=X, y=y)
    print(f"✅ Datos de entrenamiento guardados exitosamente")
    
    return X, y


if __name__ == "__main__":
    rutaBackend = os.path.dirname(os.path.abspath(__file__))
    archivoLimpio = os.path.join(rutaBackend, 'datosLimpios.csv')
    archivoSalida = os.path.join(rutaBackend, 'datosEntrenamiento.npz')
    
    if os.path.exists(archivoLimpio):
        # Para pruebas rápidas, limitar a 1000 partidas
        # Cambiar maxPartidas=None para procesar todas
        extraerFeatures(archivoLimpio, archivoSalida, muestrasPorPartida=5, maxPartidas=1000)
    else:
        print(f"❌ Error: No se encontró {archivoLimpio}")
        print(f"   Ejecuta primero limpiadorDatos.py")
