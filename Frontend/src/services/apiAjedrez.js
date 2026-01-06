import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export const predecirVictoria = async (fen) => {
    try {
        const response = await axios.post(`${API_BASE}/predict`, { fen });
        return response.data;
    } catch (error) {
        console.error('Error en predecirVictoria:', error);
        throw error;
    }
};

export const analizarMovimientos = async (fen) => {
    try {
        const response = await axios.post(`${API_BASE}/analyze-moves`, { fen });
        return response.data;
    } catch (error) {
        console.error('Error en analizarMovimientos:', error);
        throw error;
    }
};

export const obtenerFantasma = async (fen) => {
    try {
        const response = await axios.post(`${API_BASE}/ghost-move`, { fen });
        return response.data;
    } catch (error) {
        console.error('Error en obtenerFantasma:', error);
        throw error;
    }
};

export const verificarSalud = async () => {
    try {
        const response = await axios.get(`${API_BASE}/health`);
        return response.data;
    } catch (error) {
        console.error('Error en verificarSalud:', error);
        throw error;
    }
};
