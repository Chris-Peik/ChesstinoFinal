# Notas sobre Profundidad de Predicción (Depth)

## 🎯 ¿Qué es la Profundidad (Depth)?

La profundidad indica **cuántos movimientos hacia adelante** el agente predice.

### Depth = 0 (Evaluación Estática)
Solo evalúa la posición actual sin simular movimientos futuros.

### Depth = 1 (Implementado - "Fantasmas")
Predice:
1. **Tu mejor movimiento** (blancas o negras)
2. **La mejor respuesta del oponente**

**Ejemplo:**
```
Posición Inicial
    ↓ (IA predice)
e4 ← Mejor movimiento para blancas (prob: 54.5%)
    ↓ (IA predice respuesta)
e5 ← Mejor respuesta para negras (prob: 49.8%)
    ↓
[FIN - Depth 1]
```

### Depth = 2 (No implementado - Opcional)
Predice:
1. Tu movimiento
2. Respuesta del oponente
3. **Tu siguiente movimiento**

**Ejemplo:**
```
Posición Inicial
    ↓
e4 (blancas)
    ↓
e5 (negras)
    ↓
Nf3 (blancas) ← Predice hasta aquí
    ↓
[FIN - Depth 2]
```

### Depth = 3 y más
Continúa alternando: blancas → negras → blancas → negras...

---

## ⚖️ Trade-offs

| Depth | Precisión | Tiempo de Cálculo | Movimientos Evaluados |
|-------|-----------|-------------------|----------------------|
| 0 | Baja | Instantáneo | 1 |
| 1 | Buena | ~100ms | ~20-40 |
| 2 | Mejor | ~2-5s | ~400-1600 |
| 3 | Muy buena | ~1-5min | ~8000-64000 |

**Fórmula aproximada:** 
```
Evaluaciones ≈ (movimientos_promedio) ^ depth
Ejemplo: 20 movimientos promedio
- Depth 1: 20 evaluaciones
- Depth 2: 20 × 20 = 400 evaluaciones
- Depth 3: 20 × 20 × 20 = 8,000 evaluaciones
```

---

## 🎮 Implementación Actual (Depth = 1)

### Endpoint: `/ghost-move`

**Request:**
```json
{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
}
```

**Response:**
```json
{
  "movimientoUsuario": {
    "movimiento": "e2e4",
    "san": "e4",
    "probVictoria": 0.5456
  },
  "respuestaOponente": {
    "movimiento": "e7e5",
    "san": "e5",
    "probVictoria": 0.4987
  },
  "secuencia": ["e4", "e5"]
}
```

**Interpretación:**
1. **e4** es el mejor movimiento para blancas (54.56% probabilidad de ganar)
2. Después de e4, **e5** es la mejor respuesta para negras
3. Después de e4 e5, las blancas tienen 50.13% de ganar (casi equilibrado)

---

## 🔮 Cómo Funciona en el Código

### Paso 1: Analizar Movimientos del Usuario
```python
# En servicioModelo.py - analizarConFantasma()
movimientos = self.analizarMovimientos(fen)  # Evalúa todos los movimientos legales
mejorMov = movimientos[0]  # Toma el mejor
```

### Paso 2: Simular el Mejor Movimiento
```python
tablero = chess.Board(fen)
tablero.push_uci(mejorMov['movimiento'])  # Hacer el movimiento
```

### Paso 3: Analizar Respuestas del Oponente
```python
respuestas = self.analizarMovimientos(tablero.fen())  # Evalúa respuestas
mejorRespuesta = respuestas[0]  # Mejor respuesta del oponente
```

### Paso 4: Retornar Secuencia
```python
return {
    'movimientoUsuario': mejorMov,
    'respuestaOponente': mejorRespuesta,
    'secuencia': [mejorMov['san'], mejorRespuesta['san']]
}
```

---

## 🚀 Extensión Futura (Depth = 2+)

Si quisieras implementar depth=2 o más, necesitarías:

### Opción 1: Recursión Simple
```python
def analizarConProfundidad(self, fen, depth=1):
    if depth == 0:
        return self.predecir(fen)
    
    movimientos = []
    tablero = chess.Board(fen)
    
    for mov in tablero.legal_moves:
        tablero.push(mov)
        # Recursión: evaluar la posición resultante
        evaluacion = self.analizarConProfundidad(tablero.fen(), depth - 1)
        movimientos.append((mov, evaluacion))
        tablero.pop()
    
    return max(movimientos, key=lambda x: x[1])
```

### Opción 2: Minimax (Más Avanzado)
```python
def minimax(self, fen, depth, maximizando):
    if depth == 0:
        return self.predecir(fen)
    
    tablero = chess.Board(fen)
    
    if maximizando:
        maxEval = -float('inf')
        for mov in tablero.legal_moves:
            tablero.push(mov)
            eval = self.minimax(tablero.fen(), depth - 1, False)
            maxEval = max(maxEval, eval)
            tablero.pop()
        return maxEval
    else:
        minEval = float('inf')
        for mov in tablero.legal_moves:
            tablero.push(mov)
            eval = self.minimax(tablero.fen(), depth - 1, True)
            minEval = min(minEval, eval)
            tablero.pop()
        return minEval
```

**Nota:** Para depth > 1, considera usar **Alpha-Beta Pruning** para optimizar.

---

## 💡 Recomendación para el Proyecto

**Mantener Depth = 1** porque:
- ✅ Suficiente para demostrar el concepto de IA
- ✅ Respuesta rápida (~100ms)
- ✅ Muestra predicción del oponente (efecto "fantasma")
- ✅ Fácil de visualizar en la UI

**Si quieres experimentar con Depth = 2:**
- Agregar un parámetro `depth` al endpoint
- Implementar recursión o minimax
- Agregar timeout para evitar cálculos muy largos
- Considerar caché de posiciones evaluadas

---

## 📊 Visualización en el Frontend

Con depth=1, mostrarás:

```
┌─────────────────────────────────┐
│  Tu mejor movimiento: e4        │
│  Probabilidad: 54.56%           │
│  ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░ (verde)  │
├─────────────────────────────────┤
│  Respuesta esperada: e5         │
│  Probabilidad oponente: 49.87%  │
│  👻 Pieza fantasma en e5        │
└─────────────────────────────────┘
```

Esto es perfecto para el proyecto académico y muy visual para el usuario.
