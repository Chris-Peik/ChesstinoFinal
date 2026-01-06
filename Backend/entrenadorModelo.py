"""
Entrenador de Modelo - Entrena la red neuronal MLP para predecir victorias
Usa Scikit-learn MLPRegressor con arquitectura (256, 128, 64)
"""
import numpy as np
from sklearn.neural_network import MLPRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error
import joblib
import os
import time


def entrenarModelo(archivoDatos='datosEntrenamiento.npz', archivoModelo='modeloAjedrez.joblib'):
    """
    Entrena el modelo de red neuronal
    
    Args:
        archivoDatos (str): Archivo NPZ con datos de entrenamiento
        archivoModelo (str): Ruta donde guardar el modelo entrenado
    """
    print("=" * 60)
    print("🧠 ENTRENAMIENTO DE RED NEURONAL - AGENTE DE AJEDREZ")
    print("=" * 60)
    
    # Cargar datos
    print(f"\n📂 Cargando datos: {archivoDatos}")
    datos = np.load(archivoDatos)
    X = datos['X']
    y = datos['y']
    
    print(f"✅ Datos cargados:")
    print(f"   Features (X): {X.shape}")
    print(f"   Labels (y): {y.shape}")
    print(f"   Tamaño total: {X.nbytes / 1024 / 1024:.2f} MB")
    
    # Dividir en train/test (80/20)
    print(f"\n✂️  Dividiendo datos (80% train, 20% test)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, shuffle=True
    )
    
    print(f"   Train: {X_train.shape[0]} muestras")
    print(f"   Test: {X_test.shape[0]} muestras")
    
    # Crear modelo MLP
    print(f"\n🏗️  Creando modelo MLP...")
    print(f"   Arquitectura: 768 → 256 → 128 → 64 → 1")
    print(f"   Activación: ReLU")
    print(f"   Solver: Adam")
    
    modelo = MLPRegressor(
        hidden_layer_sizes=(256, 128, 64),
        activation='relu',
        solver='adam',
        max_iter=100,
        random_state=42,
        verbose=True,
        early_stopping=True,
        validation_fraction=0.1,
        n_iter_no_change=10,
        learning_rate_init=0.001
    )
    
    # Entrenar
    print(f"\n🚀 Iniciando entrenamiento...")
    inicio = time.time()
    
    modelo.fit(X_train, y_train)
    
    tiempoTotal = time.time() - inicio
    print(f"\n✅ Entrenamiento completado en {tiempoTotal:.2f} segundos")
    
    # Evaluar
    print(f"\n📊 Evaluando modelo...")
    
    # Predicciones
    y_pred_train = modelo.predict(X_train)
    y_pred_test = modelo.predict(X_test)
    
    # Métricas en train
    mse_train = mean_squared_error(y_train, y_pred_train)
    mae_train = mean_absolute_error(y_train, y_pred_train)
    
    # Métricas en test
    mse_test = mean_squared_error(y_test, y_pred_test)
    mae_test = mean_absolute_error(y_test, y_pred_test)
    
    print(f"\n📈 Resultados:")
    print(f"   TRAIN SET:")
    print(f"      MSE: {mse_train:.6f}")
    print(f"      MAE: {mae_train:.6f}")
    print(f"   TEST SET:")
    print(f"      MSE: {mse_test:.6f}")
    print(f"      MAE: {mae_test:.6f}")
    
    # Análisis de predicciones
    print(f"\n🔍 Análisis de predicciones (Test Set):")
    print(f"   Predicción mínima: {y_pred_test.min():.3f}")
    print(f"   Predicción máxima: {y_pred_test.max():.3f}")
    print(f"   Predicción promedio: {y_pred_test.mean():.3f}")
    
    # Mostrar algunas predicciones de ejemplo
    print(f"\n📋 Ejemplos de predicciones:")
    for i in range(min(5, len(y_test))):
        real = y_test[i]
        pred = y_pred_test[i]
        error = abs(real - pred)
        resultado = "Blancas" if real == 1.0 else ("Negras" if real == 0.0 else "Empate")
        print(f"   {i+1}. Real: {real:.2f} ({resultado}) | Predicción: {pred:.3f} | Error: {error:.3f}")
    
    # Guardar modelo
    print(f"\n💾 Guardando modelo en: {archivoModelo}")
    joblib.dump(modelo, archivoModelo)
    print(f"✅ Modelo guardado exitosamente")
    
    # Información del modelo
    tamañoModelo = os.path.getsize(archivoModelo) / 1024 / 1024
    print(f"   Tamaño del archivo: {tamañoModelo:.2f} MB")
    print(f"   Iteraciones realizadas: {modelo.n_iter_}")
    print(f"   Capas: {modelo.n_layers_}")
    
    print("\n" + "=" * 60)
    print("✅ PROCESO COMPLETADO")
    print("=" * 60)
    
    return modelo, mse_test, mae_test


if __name__ == "__main__":
    rutaBackend = os.path.dirname(os.path.abspath(__file__))
    archivoDatos = os.path.join(rutaBackend, 'datosEntrenamiento.npz')
    archivoModelo = os.path.join(rutaBackend, 'modeloAjedrez.joblib')
    
    if os.path.exists(archivoDatos):
        entrenarModelo(archivoDatos, archivoModelo)
    else:
        print(f"❌ Error: No se encontró {archivoDatos}")
        print(f"   Ejecuta primero extractorFeatures.py")
