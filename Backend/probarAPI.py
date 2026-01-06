"""
Script de Prueba de la API - Verifica que todos los endpoints funcionen
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def probar_health():
    """Prueba el endpoint de health"""
    print("\n" + "=" * 60)
    print("🏥 PROBANDO /health")
    print("=" * 60)
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def probar_predict():
    """Prueba el endpoint de predicción"""
    print("\n" + "=" * 60)
    print("🎯 PROBANDO /predict")
    print("=" * 60)
    
    # Posición inicial del ajedrez
    fen_inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    
    payload = {"fen": fen_inicial}
    
    try:
        response = requests.post(f"{BASE_URL}/predict", json=payload)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n📊 Predicción para posición inicial:")
            print(f"   Probabilidad Blancas: {data['probVictoriaBlancas']:.4f}")
            print(f"   Probabilidad Negras: {data['probVictoriaNegras']:.4f}")
            print(f"   Probabilidad Empate: {data['probEmpate']:.4f}")
            return True
        else:
            print(f"❌ Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def probar_analyze_moves():
    """Prueba el endpoint de análisis de movimientos"""
    print("\n" + "=" * 60)
    print("🔍 PROBANDO /analyze-moves")
    print("=" * 60)
    
    # Posición inicial
    fen_inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    
    payload = {"fen": fen_inicial}
    
    try:
        response = requests.post(f"{BASE_URL}/analyze-moves", json=payload)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n📊 Análisis de movimientos:")
            print(f"   Turno: {data['turno']}")
            print(f"   Total de movimientos: {len(data['movimientos'])}")
            
            print(f"\n🏆 Top 5 mejores movimientos:")
            for i, mov in enumerate(data['movimientos'][:5], 1):
                print(f"   {i}. {mov['san']:6s} - Prob: {mov['probVictoria']:.4f}")
            
            return True
        else:
            print(f"❌ Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def probar_ghost_move():
    """Prueba el endpoint de movimiento fantasma"""
    print("\n" + "=" * 60)
    print("👻 PROBANDO /ghost-move")
    print("=" * 60)
    
    # Posición inicial
    fen_inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    
    payload = {"fen": fen_inicial}
    
    try:
        response = requests.post(f"{BASE_URL}/ghost-move", json=payload)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n👻 Movimiento Fantasma:")
            print(f"   Mejor movimiento: {data['movimientoUsuario']['san']}")
            print(f"   Probabilidad: {data['movimientoUsuario']['probVictoria']:.4f}")
            
            if data['respuestaOponente']:
                print(f"   Respuesta esperada: {data['respuestaOponente']['san']}")
                print(f"   Probabilidad oponente: {data['respuestaOponente']['probVictoria']:.4f}")
            
            print(f"   Secuencia: {' → '.join(data['secuencia'])}")
            
            return True
        else:
            print(f"❌ Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def main():
    """Ejecuta todas las pruebas"""
    print("=" * 60)
    print("🧪 PRUEBAS DE LA API - AGENTE DE AJEDREZ")
    print("=" * 60)
    print(f"URL Base: {BASE_URL}")
    
    resultados = {
        'health': probar_health(),
        'predict': probar_predict(),
        'analyze-moves': probar_analyze_moves(),
        'ghost-move': probar_ghost_move()
    }
    
    # Resumen
    print("\n" + "=" * 60)
    print("📋 RESUMEN DE PRUEBAS")
    print("=" * 60)
    
    for nombre, resultado in resultados.items():
        simbolo = "✅" if resultado else "❌"
        print(f"{simbolo} {nombre}: {'PASÓ' if resultado else 'FALLÓ'}")
    
    todoOk = all(resultados.values())
    
    if todoOk:
        print("\n✅ TODAS LAS PRUEBAS PASARON")
        print("\n🎉 La API está funcionando correctamente!")
        print(f"📚 Documentación interactiva: {BASE_URL}/docs")
    else:
        print("\n❌ ALGUNAS PRUEBAS FALLARON")
        print("   Verifica que la API esté corriendo: python api/main.py")
    
    return todoOk


if __name__ == "__main__":
    main()
