# Agente de Ajedrez con Inteligencia Artificial

Este proyecto implementa un agente de ajedrez inteligente utilizando una arquitectura Full-Stack. El sistema consta de:
1.  **Entrenamiento:** Scripts de Python para procesar datos y entrenar una Red Neuronal.
2.  **API:** Backend en FastAPI que sirve el modelo.
3.  **Frontend:** Interfaz web en React para jugar e interactuar con el agente.

## 🚀 Requisitos Previos

*   Python 3.10+
*   Node.js v16+
*   Pip (Gestor de paquetes de Python)

---

## 🏗️ 1. Entrenamiento del Modelo (Backend)

Si deseas re-entrenar la IA desde cero, sigue estos pasos:

1.  Navega a la carpeta del Backend:
    ```bash
    cd Backend
    ```

2.  Asegúrate de tener el archivo `games.csv` (Dataset de Lichess) en la raíz del proyecto o en la carpeta Backend.

3.  Instala las dependencias (si no lo has hecho):
    ```bash
    pip install pandas numpy scikit-learn python-chess joblib
    ```

4.  Ejecuta el pipeline de entrenamiento completo:
    ```bash
    python pipelineCompleto.py
    ```
    *Este script ejecutará secuencialmente:*
    *   `limpiadorDatos.py`: Filtra y limpia el CSV.
    *   `extractorFeatures.py`: Vectoriza las partidas a formato numérico.
    *   `entrenadorModelo.py`: Entrena la Red Neuronal y guarda el archivo `modeloAjedrez.joblib`.

---

## 📡 2. Ejecución de la API (Backend)

Para iniciar el servidor que provee las predicciones:

1.  Navega a la carpeta de la API dentro del Backend:
    ```bash
    cd Backend/api
    ```

2.  Instala las dependencias de la API:
    ```bash
    pip install fastapi uvicorn
    ```

3.  Ejecuta el servidor:
    ```bash
    python main.py
    ```
    *   La API iniciará en: `http://localhost:8000`
    *   Documentación Swagger disponible en: `http://localhost:8000/docs`

---

## 💻 3. Ejecución del Frontend (React App)

Para iniciar la interfaz de usuario:

1.  Navega a la carpeta Frontend:
    ```bash
    cd Frontend
    ```

2.  Instala las dependencias (solo la primera vez):
    ```bash
    npm install
    ```

3.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```
    *   La aplicación abrirá en: `http://localhost:5173` (o el puerto que indique la consola).

---

## 🧪 Notas Adicionales

*   **Jugar en Desarrollo:** Navega a la ruta `/dev` (ej: `http://localhost:5173/dev`) para acceder al tablero de pruebas con las herramientas de depuración activas.
*   **Modelo Actual:** La API cargará automáticamente el archivo `modeloAjedrez.joblib` generado por el entrenamiento. Si re-entrenas el modelo, asegúrate de reiniciar la API para cargar los cambios.
