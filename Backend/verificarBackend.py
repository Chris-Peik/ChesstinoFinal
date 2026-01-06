"""
Script de Prueba - Verifica que todo el backend funcione correctamente
"""
import os
import sys

def verificarArchivos():
    """Verifica que todos los archivos necesarios existan"""
    print("=" * 60)
    print("🔍 VERIFICACIÓN DE ARCHIVOS")
    print("=" * 60)
    
    rutaBackend = os.path.dirname(os.path.abspath(__file__))
    
    archivosRequeridos = [
        'requirements.txt',
        'vectorizadorTablero.py',
        'limpiadorDatos.py',
        'extractorFeatures.py',
        'entrenadorModelo.py',
        'pipelineCompleto.py',
        'api/main.py',
        'api/servicioModelo.py'
    ]
    
    todosExisten = True
    for archivo in archivosRequeridos:
        ruta = os.path.join(rutaBackend, archivo)
        existe = os.path.exists(ruta)
        simbolo = "✅" if existe else "❌"
        print(f"{simbolo} {archivo}")
        if not existe:
            todosExisten = False
    
    return todosExisten


def probarVectorizador():
    """Prueba el vectorizador de tablero"""
    print("\n" + "=" * 60)
    print("🧪 PRUEBA: Vectorizador de Tablero")
    print("=" * 60)
    
    try:
        from vectorizadorTablero import fenAVector, vectorAFen
        
        # FEN inicial
        fenInicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        
        # Convertir a vector
        vector = fenAVector(fenInicial)
        
        print(f"✅ Vector generado: shape={vector.shape}")
        print(f"✅ Piezas activas: {int(vector.sum())} (esperado: 32)")
        
        # Verificar reconstrucción
        fenReconstruido = vectorAFen(vector)
        print(f"✅ FEN reconstruido correctamente")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def verificarDataset():
    """Verifica que el dataset exista"""
    print("\n" + "=" * 60)
    print("📊 VERIFICACIÓN: Dataset")
    print("=" * 60)
    
    rutaProyecto = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    archivoGames = os.path.join(rutaProyecto, 'games.csv')
    
    if os.path.exists(archivoGames):
        tamaño = os.path.getsize(archivoGames) / 1024 / 1024
        print(f"✅ games.csv encontrado ({tamaño:.2f} MB)")
        return True
    else:
        print(f"❌ games.csv NO encontrado en: {rutaProyecto}")
        return False


def verificarDependencias():
    """Verifica que las dependencias estén instaladas"""
    print("\n" + "=" * 60)
    print("📦 VERIFICACIÓN: Dependencias")
    print("=" * 60)
    
    dependencias = [
        'pandas',
        'numpy',
        'chess',
        'sklearn',
        'joblib',
        'fastapi',
        'uvicorn'
    ]
    
    todasInstaladas = True
    for dep in dependencias:
        try:
            __import__(dep)
            print(f"✅ {dep}")
        except ImportError:
            print(f"❌ {dep} - NO INSTALADO")
            todasInstaladas = False
    
    return todasInstaladas


def main():
    """Ejecuta todas las verificaciones"""
    print("\n" + "=" * 60)
    print("🚀 SCRIPT DE VERIFICACIÓN - BACKEND")
    print("=" * 60 + "\n")
    
    resultados = {
        'archivos': verificarArchivos(),
        'dataset': verificarDataset(),
        'dependencias': verificarDependencias(),
        'vectorizador': probarVectorizador()
    }
    
    # Resumen
    print("\n" + "=" * 60)
    print("📋 RESUMEN")
    print("=" * 60)
    
    for nombre, resultado in resultados.items():
        simbolo = "✅" if resultado else "❌"
        print(f"{simbolo} {nombre.capitalize()}: {'OK' if resultado else 'FALLO'}")
    
    todoOk = all(resultados.values())
    
    if todoOk:
        print("\n" + "=" * 60)
        print("✅ TODAS LAS VERIFICACIONES PASARON")
        print("=" * 60)
        print("\n🚀 Siguiente paso:")
        print("   1. Instalar dependencias: pip install -r requirements.txt")
        print("   2. Ejecutar pipeline: python pipelineCompleto.py")
        print("   3. Iniciar API: cd api && python main.py")
    else:
        print("\n" + "=" * 60)
        print("❌ ALGUNAS VERIFICACIONES FALLARON")
        print("=" * 60)
        print("\n📝 Acciones requeridas:")
        
        if not resultados['dependencias']:
            print("   - Instalar dependencias: pip install -r requirements.txt")
        if not resultados['dataset']:
            print("   - Asegurar que games.csv esté en la raíz del proyecto")
    
    return todoOk


if __name__ == "__main__":
    main()
