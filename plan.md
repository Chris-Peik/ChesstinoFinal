# Plan de Trabajo: Agente de Ajedrez con IA (Redes Neuronales + React)

## 1. Descripción del Proyecto
Desarrollo de una aplicación web local que asiste al jugador de ajedrez mostrando probabilidades de victoria en tiempo real y proyecciones de movimientos futuros ("fantasmas").
* **Enfoque Académico:** Redes Neuronales Artificiales (Supervised Learning).
* **Dataset:** Lichess Chess Game Dataset (20k games).

## 2. Stack Tecnológico
* **Frontend:** React, Vite, `react-chessboard` (UI), `chess.js` (Lógica de reglas).
* **Backend:** FastAPI (Python).
* **IA/ML:** Python, Scikit-learn, Pandas, NumPy.
* **Persistencia:** Joblib (para guardar el modelo entrenado).

---

## FASE 1: Ingeniería y Limpieza de Datos (Data Cleaning)
**Herramientas:** Python, Pandas.
**Objetivo:** Filtrar el CSV original para obtener solo partidas de alta calidad y transformarlas en datos de entrenamiento.

1.  **Carga y Filtrado Inicial con Pandas:**
    * Cargar el CSV (`games.csv`).
    * **Filtro de Ranking:** Seleccionar solo partidas donde `White Rating` Y `Black Rating` sean mayores a **1500** (o 1600 para mayor calidad). Esto asegura que la IA aprenda de jugadores competentes.
    * **Filtro de Turnos:** Eliminar partidas con `turns` < 10 (evita abandonos inmediatos o mates de principiante).
    * **Filtro de Estado:** Usar `Rated == True`.
    * *(Opcional)* Filtrar por `Time Increment` para evitar partidas *Bullet* si se desea un juego más posicional.

2.  **Codificación del Resultado (Target Y):**
    * Transformar la columna `winner` a valores numéricos para la Red Neuronal:
        * `white` -> 1.0
        * `black` -> 0.0
        * `draw` -> 0.5 (Esto es crucial para que la red entienda el "empate").

3.  **Parsing de Movimientos (Feature Extraction X):**
    * Usar la librería `python-chess`.
    * Iterar sobre las partidas limpias.
    * Reproducir los movimientos de la columna `moves` en un tablero virtual.
    * **Sampling (Muestreo):** No guardar *todas* las posiciones de una partida (están muy correlacionadas).
        * *Estrategia:* Tomar posiciones aleatorias de cada partida (ej. 5 posiciones del medio juego por partida).
    * Convertir cada posición (FEN) en un vector numérico (Input para la Red).

4.  **Guardado:**
    * Exportar el dataframe limpio y procesado a un archivo `.npz` (NumPy compressed) o `pickle` para una carga rápida durante el entrenamiento.

## FASE 2: Entrenamiento de la Red Neuronal (Scikit-Learn)
**Objetivo:** Crear el modelo que predice el % de victoria.

1.  **Vectorización del Tablero:**
    * Crear una función `board_to_vector(fen)` que transforme la cadena FEN en un array plano de NumPy (ej. 768 entradas o similar).
2.  **Diseño del Modelo (MLP):**
    * Utilizar `MLPRegressor` (Multi-Layer Perceptron) de Scikit-learn.
    * Configuración inicial sugerida: Capas ocultas `(256, 128, 64)`, activación `relu`.
3.  **Entrenamiento:**
    * Dividir data en Train/Test (80/20).
    * Entrenar el modelo.
    * Evaluar métricas (Mean Squared Error).
4.  **Serialización:**
    * Guardar el modelo entrenado usando `joblib` para no re-entrenar cada vez.

## FASE 3: Backend con FastAPI
**Objetivo:** Exponer el modelo entrenado como una API local.

1.  **Setup:** Instalar FastAPI y Uvicorn.
2.  **Endpoint de Predicción (`/predict`):**
    * Recibe: Un string FEN (estado actual del tablero).
    * Proceso:
        1. Convierte FEN a vector.
        2. Carga el modelo `.joblib`.
        3. Ejecuta `model.predict()`.
    * Retorna: `{ "win_probability_white": 0.75 }`.
3.  **Endpoint de Análisis (`/analyze-moves`):**
    * Recibe: FEN actual.
    * Proceso: Genera todos los movimientos legales, predice el winrate para cada uno y los ordena.
    * Retorna: Lista de movimientos con su % de éxito.

## FASE 4: Frontend (React)
**Objetivo:** Interfaz visual interactiva.

1.  **Tablero Base:** Integrar `react-chessboard` vinculado a una instancia de `chess.js`.
2.  **Integración con API:**
    * Al hacer clic en una pieza (o al ser el turno del usuario), enviar el FEN de los posibles movimientos al backend.
3.  **Visualización de Probabilidades:**
    * Pintar las casillas de destino con colores (Verde = alta prob. de ganar, Rojo = baja).
    * Mostrar una barra de progreso con el % de victoria actual.

## FASE 5: Los "Fantasmas" (Búsqueda + Predicción)
**Objetivo:** Mostrar la respuesta esperada del oponente.

1.  **Lógica:**
    * Si el usuario hace el movimiento A, ¿cuál es el movimiento B que maximiza la victoria del oponente según la IA?
2.  **Implementación:**
    * En el endpoint `/analyze-moves`, para el mejor movimiento del usuario, simular un nivel de profundidad extra (Depth=1).
    * Retornar la secuencia: `[MovimientoUsuario, MejorRespuestaOponente]`.
3.  **UI:** Dibujar flechas o piezas translúcidas en el tablero indicando esta secuencia.

---

## Notas para Antigravity
* Priorizar que el modelo funcione en local (CPU) usando Scikit-learn `MLPRegressor`.
* La representación del tablero es la clave: usar **One-Hot Encoding** para las piezas (6 tipos x 2 colores x 64 casillas = 768 entradas).
* Mantener el frontend separado del backend para modularidad.