"""
Limpiador de Datos - Filtra y procesa el dataset de Lichess
Aplica filtros de calidad para obtener partidas de jugadores competentes
"""
import pandas as pd
import os

def limpiarDatos(archivoEntrada='games.csv', archivoSalida='datosLimpios.csv'):
    """
    Limpia el dataset de partidas de ajedrez aplicando filtros de calidad
    
    Args:
        archivoEntrada (str): Ruta al CSV original
        archivoSalida (str): Ruta donde guardar los datos limpios
    """
    print(f"📂 Cargando dataset: {archivoEntrada}")
    
    # Cargar el CSV
    df = pd.read_csv(archivoEntrada)
    print(f"✅ Dataset cargado: {len(df)} partidas")
    print(f"📊 Columnas disponibles: {list(df.columns)}")
    
    # Guardar tamaño original
    totalOriginal = len(df)
    
    # FILTRO 1: Rating mínimo de 1500 para ambos jugadores
    print("\n🔍 Aplicando filtros...")
    df = df[(df['white_rating'] >= 1500) & (df['black_rating'] >= 1500)]
    print(f"   ✓ Rating >= 1500: {len(df)} partidas ({len(df)/totalOriginal*100:.1f}%)")
    
    # FILTRO 2: Mínimo 10 turnos (evita abandonos rápidos)
    df = df[df['turns'] >= 10]
    print(f"   ✓ Turnos >= 10: {len(df)} partidas ({len(df)/totalOriginal*100:.1f}%)")
    
    # FILTRO 3: Solo partidas clasificatorias
    df = df[df['rated'] == True]
    print(f"   ✓ Partidas clasificatorias: {len(df)} partidas ({len(df)/totalOriginal*100:.1f}%)")
    
    # CODIFICACIÓN DEL RESULTADO (Target Y)
    # white -> 1.0, black -> 0.0, draw -> 0.5
    print("\n🎯 Codificando resultados...")
    def codificarGanador(ganador):
        if ganador == 'white':
            return 1.0
        elif ganador == 'black':
            return 0.0
        else:  # draw
            return 0.5
    
    df['resultado'] = df['winner'].apply(codificarGanador)
    
    # Estadísticas de resultados
    print(f"   Victorias blancas: {(df['resultado'] == 1.0).sum()}")
    print(f"   Victorias negras: {(df['resultado'] == 0.0).sum()}")
    print(f"   Empates: {(df['resultado'] == 0.5).sum()}")
    
    # Guardar datos limpios
    print(f"\n💾 Guardando datos limpios en: {archivoSalida}")
    df.to_csv(archivoSalida, index=False)
    print(f"✅ Proceso completado: {len(df)} partidas guardadas")
    
    return df


if __name__ == "__main__":
    # Buscar el archivo games.csv en la raíz del proyecto
    rutaProyecto = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    archivoGames = os.path.join(rutaProyecto, 'games.csv')
    archivoLimpio = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datosLimpios.csv')
    
    if os.path.exists(archivoGames):
        limpiarDatos(archivoGames, archivoLimpio)
    else:
        print(f"❌ Error: No se encontró {archivoGames}")
        print(f"   Buscando en: {rutaProyecto}")
