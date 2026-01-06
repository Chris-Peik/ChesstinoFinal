"""
Script de Pipeline Completo - Ejecuta todo el proceso de datos y entrenamiento
"""
import os
import sys

def ejecutarPipeline():
    """Ejecuta el pipeline completo de procesamiento y entrenamiento"""
    
    print("=" * 70)
    print("🎯 PIPELINE COMPLETO - AGENTE DE AJEDREZ IA")
    print("=" * 70)
    
    rutaBackend = os.path.dirname(os.path.abspath(__file__))
    
    # PASO 1: Limpiar datos
    print("\n" + "=" * 70)
    print("PASO 1/3: LIMPIEZA DE DATOS")
    print("=" * 70)
    
    from limpiadorDatos import limpiarDatos
    rutaProyecto = os.path.dirname(rutaBackend)
    archivoGames = os.path.join(rutaProyecto, 'games.csv')
    archivoLimpio = os.path.join(rutaBackend, 'datosLimpios.csv')
    
    if not os.path.exists(archivoGames):
        print(f"❌ Error: No se encontró {archivoGames}")
        return False
    
    limpiarDatos(archivoGames, archivoLimpio)
    
    # PASO 2: Extraer features
    print("\n" + "=" * 70)
    print("PASO 2/3: EXTRACCIÓN DE FEATURES")
    print("=" * 70)
    
    from extractorFeatures import extraerFeatures
    archivoEntrenamiento = os.path.join(rutaBackend, 'datosEntrenamiento.npz')
    
    # Para prueba rápida: 1000 partidas
    # Para producción: maxPartidas=None (todas las partidas)
    extraerFeatures(archivoLimpio, archivoEntrenamiento, 
                   muestrasPorPartida=5, maxPartidas=20000)
    
    # PASO 3: Entrenar modelo
    print("\n" + "=" * 70)
    print("PASO 3/3: ENTRENAMIENTO DEL MODELO")
    print("=" * 70)
    
    from entrenadorModelo import entrenarModelo
    archivoModelo = os.path.join(rutaBackend, 'modeloAjedrez.joblib')
    
    modelo, mse, mae = entrenarModelo(archivoEntrenamiento, archivoModelo)
    
    # Resumen final
    print("\n" + "=" * 70)
    print("✅ PIPELINE COMPLETADO EXITOSAMENTE")
    print("=" * 70)
    print(f"\n📁 Archivos generados:")
    print(f"   1. {archivoLimpio}")
    print(f"   2. {archivoEntrenamiento}")
    print(f"   3. {archivoModelo}")
    print(f"\n📊 Métricas finales:")
    print(f"   MSE: {mse:.6f}")
    print(f"   MAE: {mae:.6f}")
    print(f"\n🚀 Siguiente paso: Ejecutar la API con FastAPI")
    
    return True


if __name__ == "__main__":
    ejecutarPipeline()
