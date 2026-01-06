// Servicio para interactuar con la API de análisis de ajedrez

const API_BASE_URL = "http://localhost:8000";

export interface PredictionResponse {
    probVictoriaBlancas: number;
    probVictoriaNegras: number;
    probEmpate: number;
}

export interface MoveAnalysis {
    san: string;
    probVictoria: number;
    from?: string;
    to?: string;
}

export interface AnalyzeMovesResponse {
    turno: string;
    movimientos: MoveAnalysis[];
}

export interface GhostMoveResponse {
    movimientoUsuario: MoveAnalysis;
    respuestaOponente: MoveAnalysis | null;
    secuencia: string[];
}

class ChessAPIService {
    /**
     * Verifica que la API esté disponible
     */
    async checkHealth(): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            return response.ok;
        } catch (error) {
            console.error("API no disponible:", error);
            return false;
        }
    }

    /**
     * Obtiene la predicción de victoria para una posición FEN
     */
    async predict(fen: string): Promise<PredictionResponse | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/predict`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fen }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error al obtener predicción:", error);
            return null;
        }
    }

    /**
     * Analiza todos los movimientos posibles desde una posición
     */
    async analyzeMoves(fen: string): Promise<AnalyzeMovesResponse | null> {
        console.log("📡 [API] Llamando a /analyze-moves");
        console.log("📊 [API] FEN:", fen);

        try {
            const response = await fetch(`${API_BASE_URL}/analyze-moves`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fen }),
            });

            console.log("📡 [API] Response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error("❌ [API] Error HTTP:", response.status, errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("✅ [API] Respuesta completa:", data);
            console.log("📈 [API] Total movimientos:", data.movimientos?.length || 0);

            if (data.movimientos && data.movimientos.length > 0) {
                console.log("🎯 [API] Top 3 movimientos:", data.movimientos.slice(0, 3));
            }

            return data;
        } catch (error) {
            console.error("❌ [API] Error al analizar movimientos:", error);
            return null;
        }
    }

    /**
     * Obtiene el mejor movimiento ("ghost move") y su respuesta
     */
    async getGhostMove(fen: string): Promise<GhostMoveResponse | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/ghost-move`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fen }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error("Error al obtener ghost move:", error);
            return null;
        }
    }
}

// Exportar instancia singleton
const chessAPI = new ChessAPIService();
export default chessAPI;
