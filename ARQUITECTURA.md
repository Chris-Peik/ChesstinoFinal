# Arquitectura y Flujo del Sistema - Agente de Ajedrez IA

## 📐 Diagrama de Arquitectura

```mermaid
graph TB
    subgraph "Datos"
        CSV[games.csv<br/>20k partidas Lichess]
    end
    
    subgraph "Procesamiento de Datos"
        CLEAN[limpiadorDatos.py<br/>Filtrado y limpieza]
        EXTRACT[extractorFeatures.py<br/>Extracción de posiciones]
        VEC[vectorizadorTablero.py<br/>FEN → Vector 768D]
    end
    
    subgraph "Entrenamiento"
        TRAIN[entrenadorModelo.py<br/>MLP: 768→256→128→64→1]
        MODEL[modeloAjedrez.joblib<br/>Modelo entrenado]
    end
    
    subgraph "API Backend"
        SERV[servicioModelo.py<br/>Carga modelo + predicciones]
        API[main.py<br/>FastAPI endpoints]
    end
    
    subgraph "Frontend (Futuro)"
        REACT[React + Vite<br/>Interfaz de usuario]
        BOARD[react-chessboard<br/>Tablero interactivo]
    end
    
    CSV --> CLEAN
    CLEAN --> |datosLimpios.csv| EXTRACT
    VEC -.-> EXTRACT
    EXTRACT --> |datosEntrenamiento.npz| TRAIN
    TRAIN --> MODEL
    MODEL --> SERV
    VEC -.-> SERV
    SERV --> API
    API --> |HTTP/JSON| REACT
    REACT --> BOARD
    
    style CSV fill:#e1f5ff
    style MODEL fill:#ffe1e1
    style API fill:#e1ffe1
    style REACT fill:#fff4e1
```

---

## 🔄 Flujo de Datos Detallado

### 1️⃣ Pipeline de Entrenamiento

```mermaid
sequenceDiagram
    participant User
    participant Pipeline as pipelineCompleto.py
    participant Cleaner as limpiadorDatos.py
    participant Extractor as extractorFeatures.py
    participant Vectorizer as vectorizadorTablero.py
    participant Trainer as entrenadorModelo.py
    
    User->>Pipeline: python pipelineCompleto.py
    
    Pipeline->>Cleaner: Limpiar datos
    Cleaner->>Cleaner: Filtrar rating >= 1500
    Cleaner->>Cleaner: Filtrar turns >= 10
    Cleaner->>Cleaner: Codificar resultados
    Cleaner-->>Pipeline: datosLimpios.csv
    
    Pipeline->>Extractor: Extraer features
    Extractor->>Extractor: Parsear movimientos
    Extractor->>Extractor: Muestrear 5 posiciones/partida
    Extractor->>Vectorizer: Convertir FEN a vector
    Vectorizer-->>Extractor: Vector 768D
    Extractor-->>Pipeline: datosEntrenamiento.npz
    
    Pipeline->>Trainer: Entrenar modelo
    Trainer->>Trainer: Split 80/20
    Trainer->>Trainer: MLP(256,128,64)
    Trainer->>Trainer: Entrenar con Adam
    Trainer-->>Pipeline: modeloAjedrez.joblib
    
    Pipeline-->>User: ✅ Pipeline completado
```

### 2️⃣ Flujo de la API

```mermaid
sequenceDiagram
    participant Client as Cliente (Frontend/Postman)
    participant API as main.py
    participant Service as servicioModelo.py
    participant Model as modeloAjedrez.joblib
    participant Vec as vectorizadorTablero.py
    
    Client->>API: POST /predict<br/>{fen: "..."}
    API->>Service: predecir(fen)
    Service->>Vec: fenAVector(fen)
    Vec-->>Service: vector[768]
    Service->>Model: model.predict(vector)
    Model-->>Service: probabilidad
    Service-->>API: probBlancas: 0.52
    API-->>Client: {probVictoriaBlancas: 0.52,<br/>probVictoriaNegras: 0.48}
    
    Client->>API: POST /analyze-moves<br/>{fen: "..."}
    API->>Service: analizarMovimientos(fen)
    Service->>Service: Generar movimientos legales
    loop Para cada movimiento
        Service->>Vec: fenAVector(nuevoFEN)
        Vec-->>Service: vector[768]
        Service->>Model: model.predict(vector)
        Model-->>Service: probabilidad
    end
    Service-->>API: Lista ordenada de movimientos
    API-->>Client: {movimientos: [...],<br/>mejorMovimiento: {...}}
```

---

## 📁 Estructura de Archivos

```
Agente/
├── games.csv                          # Dataset original (20k partidas)
├── plan.md                            # Plan del proyecto (original)
│
├── Backend/
│   ├── requirements.txt               # Dependencias Python
│   ├── README.md                      # Documentación del backend
│   │
│   ├── vectorizadorTablero.py         # 🔧 Utilidad: FEN ↔ Vector
│   ├── limpiadorDatos.py              # 📊 Paso 1: Limpieza
│   ├── extractorFeatures.py          # 📊 Paso 2: Extracción
│   ├── entrenadorModelo.py           # 🧠 Paso 3: Entrenamiento
│   ├── pipelineCompleto.py           # 🚀 Ejecuta todo el pipeline
│   │
│   ├── verificarBackend.py           # ✅ Script de verificación
│   ├── probarAPI.py                  # 🧪 Script de pruebas de API
│   │
│   ├── datosLimpios.csv              # 📄 Generado: Datos filtrados
│   ├── datosEntrenamiento.npz        # 📄 Generado: Features vectorizadas
│   ├── modeloAjedrez.joblib          # 🧠 Generado: Modelo entrenado
│   │
│   └── api/
│       ├── main.py                   # 🌐 Aplicación FastAPI
│       └── servicioModelo.py         # 🔧 Servicio del modelo
│
└── Frontend/                          # (Fase 4 - Pendiente)
    └── (React + Vite)
```

---

## 🔀 Flujo de Trabajo

### Desarrollo Inicial (Completado ✅)

```
1. Preparación de Datos
   games.csv → limpiadorDatos.py → datosLimpios.csv
   
2. Extracción de Features
   datosLimpios.csv → extractorFeatures.py → datosEntrenamiento.npz
                       ↑
                       vectorizadorTablero.py
   
3. Entrenamiento
   datosEntrenamiento.npz → entrenadorModelo.py → modeloAjedrez.joblib
   
4. Despliegue API
   modeloAjedrez.joblib → servicioModelo.py → main.py → 🌐 API
```

### Uso en Producción (Futuro)

```
Frontend (React)
    ↓ HTTP Request
API (FastAPI)
    ↓ Carga modelo
servicioModelo.py
    ↓ Predicción
modeloAjedrez.joblib
    ↓ Resultado
Frontend (Visualización)
```

---

## 🎯 Puntos de Entrada

| Script | Propósito | Cuándo usar |
|--------|-----------|-------------|
| `pipelineCompleto.py` | Ejecuta todo el proceso | Primera vez / Reentrenamiento |
| `limpiadorDatos.py` | Solo limpieza | Probar filtros |
| `extractorFeatures.py` | Solo extracción | Probar vectorización |
| `entrenadorModelo.py` | Solo entrenamiento | Ajustar hiperparámetros |
| `api/main.py` | Iniciar API | Desarrollo / Producción |
| `verificarBackend.py` | Verificar setup | Debugging |
| `probarAPI.py` | Probar endpoints | Testing |

---

## 🔄 Ciclo de Vida del Modelo

```mermaid
graph LR
    A[Datos Crudos] --> B[Limpieza]
    B --> C[Extracción]
    C --> D[Entrenamiento]
    D --> E[Evaluación]
    E --> F{¿MSE < 0.3?}
    F -->|No| G[Ajustar<br/>hiperparámetros]
    G --> D
    F -->|Sí| H[Guardar Modelo]
    H --> I[Desplegar API]
    I --> J[Uso en Producción]
    J --> K[Recopilar Feedback]
    K --> L{¿Reentrenar?}
    L -->|Sí| A
    L -->|No| J
```

---

## 📊 Transformación de Datos

### Formato de Entrada (CSV)
```
white_rating,black_rating,moves,winner,turns,rated
1600,1550,"e4 e5 Nf3 Nc6...",white,42,True
```

### Después de Limpieza
```
white_rating,black_rating,moves,winner,turns,rated,resultado
1600,1550,"e4 e5 Nf3 Nc6...",white,42,True,1.0
```

### Después de Extracción (NPZ)
```python
{
    'X': array([[0,0,1,0,...], [0,1,0,0,...], ...]),  # Shape: (N, 768)
    'y': array([1.0, 0.5, 0.0, ...])                  # Shape: (N,)
}
```

### Modelo Entrenado
```
Input: [768] → Hidden1: [256] → Hidden2: [128] → Hidden3: [64] → Output: [1]
```

### API Response
```json
{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "probVictoriaBlancas": 0.52,
  "probVictoriaNegras": 0.48,
  "probEmpate": 0.04
}
```

---

## 🧩 Dependencias entre Módulos

```mermaid
graph TD
    VEC[vectorizadorTablero.py]
    CLEAN[limpiadorDatos.py]
    EXTRACT[extractorFeatures.py]
    TRAIN[entrenadorModelo.py]
    SERV[servicioModelo.py]
    API[main.py]
    
    EXTRACT --> VEC
    EXTRACT --> CLEAN
    TRAIN --> EXTRACT
    SERV --> VEC
    SERV --> TRAIN
    API --> SERV
    
    style VEC fill:#ffd700
    style API fill:#90ee90
```

**Leyenda:**
- 🟡 **Módulo base** (sin dependencias)
- 🟢 **Punto de entrada** (API)
- Flechas indican "depende de"
