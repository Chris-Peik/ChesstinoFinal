# Comandos para Ejecutar y Probar la API (ACTUALIZADO)

## 🚀 Iniciar la API

```bash
cd Backend\api
python main.py
```

**Nota:** Si el puerto 8000 está ocupado, detén el proceso anterior:
```bash
# Encontrar el proceso
netstat -ano | findstr :8000

# Detener el proceso (reemplaza PID con el número que aparece)
taskkill /F /PID <PID>
```

---

## 🧪 Probar la API

### ✅ Opción 1: Script de Prueba Completo (Recomendado)
```bash
cd Backend
python probarAPI.py
```

Este script requiere que la API esté corriendo en http://localhost:8000

### ✅ Opción 2: Prueba Sin API (Prueba Directa del Modelo)
```bash
cd Backend
python probarCorreccion.py
```

Este script NO requiere que la API esté corriendo. Prueba directamente las funciones del modelo.

### ✅ Opción 3: Documentación Interactiva
1. Inicia la API
2. Abre: **http://localhost:8000/docs**
3. Prueba los endpoints desde Swagger UI

---

## 📊 Endpoints Disponibles

| Endpoint | Método | Estado | Descripción |
|----------|--------|--------|-------------|
| `/health` | GET | ✅ | Estado del servidor |
| `/predict` | POST | ✅ | Predicción de victoria |
| `/analyze-moves` | POST | ✅ CORREGIDO | Análisis de movimientos |
| `/ghost-move` | POST | ✅ CORREGIDO | Movimiento + respuesta |
| `/docs` | GET | ✅ | Documentación Swagger |

---

## 🐛 Bugs Corregidos

### ✅ Error: "san() and lan() expect move to be legal"

**Causa:** Llamar `tablero.san(movimiento)` después de `tablero.push(movimiento)`

**Solución:** Obtener la notación SAN ANTES de hacer el push

**Archivos modificados:**
- `Backend/api/servicioModelo.py` (línea 86)
- `Backend/api/main.py` (actualizado a Pydantic V2)

**Verificación:**
```bash
cd Backend
python probarCorreccion.py
```

Resultado esperado:
```
✅ Análisis completado exitosamente!
Total de movimientos legales: 20
🏆 Top 5 mejores movimientos:
   1. e4     (UCI: e2e4  ) - Prob: 0.5456
   2. d4     (UCI: d2d4  ) - Prob: 0.5398
   ...
✅ TODAS LAS PRUEBAS PASARON
🎉 El bug ha sido corregido exitosamente!
```

---

## 🔧 Solución de Problemas

### Puerto 8000 ocupado
```bash
# Ver qué proceso usa el puerto
netstat -ano | findstr :8000

# Matar el proceso
taskkill /F /PID <número>
```

### Modelo no encontrado
```bash
cd Backend
python pipelineCompleto.py
```

### Dependencias faltantes
```bash
cd Backend
pip install -r requirements.txt
```

---

## 📝 Ejemplos de Uso

### Ejemplo 1: Predicción Simple
```bash
# Iniciar API
cd Backend\api
python main.py

# En otra terminal, probar
cd Backend
python -c "import requests; print(requests.post('http://localhost:8000/predict', json={'fen': 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}).json())"
```

### Ejemplo 2: Análisis de Movimientos
Visita http://localhost:8000/docs y usa la interfaz Swagger para probar `/analyze-moves`

### Ejemplo 3: Prueba Offline (Sin API)
```bash
cd Backend
python probarCorreccion.py
```

---

## ✅ Estado Actual

| Componente | Estado | Notas |
|------------|--------|-------|
| Pipeline | ✅ | Completado con 1000 partidas |
| Modelo | ✅ | MSE: 0.45, MAE: 0.35 |
| API | ✅ | Corriendo sin errores |
| `/predict` | ✅ | Funcionando |
| `/analyze-moves` | ✅ | Bug corregido |
| `/ghost-move` | ✅ | Bug corregido |
| Documentación | ✅ | Swagger UI disponible |

---

## 🎯 Próximo Paso

Con el backend completamente funcional y corregido, estamos listos para:

**Fase 4: Desarrollo del Frontend (React + Vite)**
