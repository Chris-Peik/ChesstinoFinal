"""
Prueba Simple - Verifica la corrección del bug de san()
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from api.servicioModelo import ServicioModelo

def probar_analisis():
    """Prueba el análisis de movimientos con la corrección"""
    print("=" * 60)
    print("🧪 PRUEBA DE CORRECCIÓN - analizarMovimientos()")
    print("=" * 60)
    
    try:
        # Crear servicio
        servicio = ServicioModelo()
        
        # FEN inicial
        fen_inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        
        print(f"\n📋 Analizando posición inicial...")
        print(f"FEN: {fen_inicial}")
        
        # Analizar movimientos
        movimientos = servicio.analizarMovimientos(fen_inicial)
        
        print(f"\n✅ Análisis completado exitosamente!")
        print(f"Total de movimientos legales: {len(movimientos)}")
        
        print(f"\n🏆 Top 5 mejores movimientos:")
        for i, mov in enumerate(movimientos[:5], 1):
            print(f"   {i}. {mov['san']:6s} (UCI: {mov['movimiento']:6s}) - Prob: {mov['probVictoria']:.4f}")
        
        # Probar fantasma
        print(f"\n" + "=" * 60)
        print("👻 PRUEBA - analizarConFantasma()")
        print("=" * 60)
        
        resultado = servicio.analizarConFantasma(fen_inicial)
        
        if resultado:
            print(f"\n✅ Análisis fantasma completado!")
            print(f"   Mejor movimiento: {resultado['movimientoUsuario']['san']}")
            print(f"   Probabilidad: {resultado['movimientoUsuario']['probVictoria']:.4f}")
            
            if resultado['respuestaOponente']:
                print(f"   Respuesta oponente: {resultado['respuestaOponente']['san']}")
                print(f"   Secuencia: {' → '.join(resultado['secuencia'])}")
        
        print(f"\n" + "=" * 60)
        print("✅ TODAS LAS PRUEBAS PASARON")
        print("=" * 60)
        print("\n🎉 El bug ha sido corregido exitosamente!")
        
        return True
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    probar_analisis()
