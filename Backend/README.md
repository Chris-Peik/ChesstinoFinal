# Backend - Agente de Ajedrez IA

Este directorio contiene todo el backend del agente de ajedrez con IA.

## 📁 Estructura

```
Backend/
├── api/                          # API FastAPI
│   ├── main.py                  # Aplicación FastAPI con endpoints
│   └── servicioModelo.py        # Servicio para cargar y usar el modelo
├── vectorizadorTablero.py       # Conversión FEN → Vector
├── limpiadorDatos.py            # Limpieza del dataset
├── extractorFeatures.py         # Extracción de features
├── entrenadorModelo.py          # Entrenamiento del modelo
├── pipelineCompleto.py          # Pipeline completo automatizado
└── requirements.txt             # Dependencias Python
```

## 🚀 Instalación

1. Instalar dependencias:
```bash
pip install -r requirements.txt
```

## 📊 Uso

### Opción 1: Pipeline Completo (Recomendado)

Ejecuta todo el proceso de una vez:

```bash
python pipelineCompleto.py
```

Esto ejecutará:
1. Limpieza de datos (`limpiadorDatos.py`)
2. Extracción de features (`extractorFeatures.py`)
3. Entrenamiento del modelo (`entrenadorModelo.py`)

### Opción 2: Paso a Paso

#### 1. Limpiar datos
```bash
python limpiadorDatos.py
```
Genera: `datosLimpios.csv`

#### 2. Extraer features
```bash
python extractorFeatures.py
```
Genera: `datosEntrenamiento.npz`

#### 3. Entrenar modelo
```bash
python entrenadorModelo.py
```
Genera: `modeloAjedrez.joblib`

### 🌐 Ejecutar API

Una vez entrenado el modelo:

```bash
cd api
python main.py
```

La API estará disponible en:
- **URL Base**: http://localhost:8000
- **Documentación**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 📡 Endpoints de la API

### POST /predict
Predice probabilidad de victoria para una posición.

**Request:**
```json
{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
}
```

**Response:**
```json
{
  "fen": "...",
  "probVictoriaBlancas": 0.52,
  "probVictoriaNegras": 0.48,
  "probEmpate": 0.04
}
```

### POST /analyze-moves
Analiza todos los movimientos legales.

**Response:**
```json
{
  "fen": "...",
  "turno": "blancas",
  "movimientos": [
    {
      "movimiento": "e2e4",
      "san": "e4",
      "probVictoria": 0.55,
      "probBlancas": 0.55
    }
  ],
  "mejorMovimiento": {...}
}
```

### POST /ghost-move
Obtiene el mejor movimiento y la respuesta esperada del oponente.

**Response:**
```json
{
  "movimientoUsuario": {...},
  "respuestaOponente": {...},
  "secuencia": ["e4", "e5"]
}
```

## 🧪 Testing

Probar el vectorizador:
```bash
python vectorizadorTablero.py
```

## 📝 Notas

- El modelo usa **One-Hot Encoding**: 768 features (6 tipos × 2 colores × 64 casillas)
- Arquitectura MLP: **768 → 256 → 128 → 64 → 1**
- Dataset filtrado: Rating > 1500, Turnos > 10, Solo partidas clasificatorias
- Por defecto procesa **1000 partidas** para pruebas rápidas
  - Para producción: editar `pipelineCompleto.py` y cambiar `maxPartidas=None`
