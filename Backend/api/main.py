"""
API FastAPI - Endpoints para predicción de ajedrez
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from servicioModelo import obtenerServicio

# Crear aplicación FastAPI
app = FastAPI(
    title="API Agente de Ajedrez",
    description="API para predicción de victorias en ajedrez usando redes neuronales",
    version="1.0.0"
)

# Configurar CORS para desarrollo local
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite y React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Modelos de datos
class PosicionRequest(BaseModel):
    fen: str
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
            }
        }
    }


class PrediccionResponse(BaseModel):
    fen: str
    probVictoriaBlancas: float
    probVictoriaNegras: float
    probEmpate: float


class MovimientoAnalizado(BaseModel):
    movimiento: str
    san: str
    probVictoria: float
    probBlancas: float


class AnalisisResponse(BaseModel):
    fen: str
    turno: str
    movimientos: list[MovimientoAnalizado]
    mejorMovimiento: MovimientoAnalizado | None


# Endpoints
@app.get("/")
async def root():
    """Endpoint raíz"""
    return {
        "mensaje": "API Agente de Ajedrez",
        "version": "1.0.0",
        "endpoints": {
            "prediccion": "/predict",
            "analisis": "/analyze-moves",
            "fantasma": "/ghost-move"
        }
    }


@app.post("/predict", response_model=PrediccionResponse)
async def predecir(posicion: PosicionRequest):
    """
    Predice la probabilidad de victoria para la posición actual
    
    Args:
        posicion: Objeto con el FEN del tablero
        
    Returns:
        Probabilidades de victoria para blancas, negras y empate
    """
    try:
        servicio = obtenerServicio()
        probBlancas = servicio.predecir(posicion.fen)
        
        # Calcular probabilidades aproximadas
        # Esto es una simplificación, el modelo predice un valor continuo
        probNegras = 1.0 - probBlancas
        probEmpate = 1.0 - abs(probBlancas - 0.5) * 2  # Máximo en 0.5
        
        return PrediccionResponse(
            fen=posicion.fen,
            probVictoriaBlancas=round(probBlancas, 4),
            probVictoriaNegras=round(probNegras, 4),
            probEmpate=round(probEmpate, 4)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción: {str(e)}")


@app.post("/analyze-moves", response_model=AnalisisResponse)
async def analizarMovimientos(posicion: PosicionRequest):
    """
    Analiza todos los movimientos legales y los ordena por probabilidad
    
    Args:
        posicion: Objeto con el FEN del tablero
        
    Returns:
        Lista de movimientos ordenados por probabilidad de éxito
    """
    try:
        servicio = obtenerServicio()
        movimientos = servicio.analizarMovimientos(posicion.fen)
        
        # Determinar turno
        turno = "blancas" if posicion.fen.split()[1] == 'w' else "negras"
        
        # Convertir a modelos Pydantic
        movsAnalizado = [MovimientoAnalizado(**mov) for mov in movimientos]
        
        return AnalisisResponse(
            fen=posicion.fen,
            turno=turno,
            movimientos=movsAnalizado,
            mejorMovimiento=movsAnalizado[0] if movsAnalizado else None
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en análisis: {str(e)}")


@app.post("/ghost-move")
async def movimientoFantasma(posicion: PosicionRequest):
    """
    Obtiene el mejor movimiento y la respuesta esperada del oponente (fantasma)
    
    Args:
        posicion: Objeto con el FEN del tablero
        
    Returns:
        Mejor movimiento con la respuesta esperada del oponente
    """
    try:
        servicio = obtenerServicio()
        resultado = servicio.analizarConFantasma(posicion.fen)
        
        if resultado is None:
            raise HTTPException(status_code=400, detail="No hay movimientos legales")
        
        return resultado
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en análisis fantasma: {str(e)}")


@app.get("/health")
async def health():
    """Endpoint de salud"""
    try:
        servicio = obtenerServicio()
        return {
            "status": "ok",
            "modelo_cargado": servicio.modelo is not None
        }
    except Exception as e:
        return {
            "status": "error",
            "mensaje": str(e)
        }


if __name__ == "__main__":
    print("🚀 Iniciando API de Agente de Ajedrez...")
    print("📡 Servidor corriendo en: http://localhost:8000")
    print("📚 Documentación en: http://localhost:8000/docs")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
