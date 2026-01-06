import {
    Card,
    CardContent,
    Typography,
    List,
    ListItem,
    ListItemText,
    Divider,
    Box,
    Chip,
    CircularProgress,
} from '@mui/material';
import BarraProgreso from './BarraProgreso';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

export default function PanelAnalisis({
    prediccion,
    analisis,
    fantasma,
    cargando
}) {
    if (cargando) {
        return (
            <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent>
                {/* Probabilidades de Victoria */}
                <Typography variant="h6" gutterBottom>
                    Probabilidad de Victoria
                </Typography>

                {prediccion && (
                    <Box sx={{ mb: 3 }}>
                        <BarraProgreso
                            probabilidad={prediccion.probVictoriaBlancas}
                            jugador="Blancas"
                            label="⚪ Blancas"
                        />
                        <BarraProgreso
                            probabilidad={prediccion.probVictoriaNegras}
                            jugador="Negras"
                            label="⚫ Negras"
                        />
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Empate: {(prediccion.probEmpate * 100).toFixed(2)}%
                        </Typography>
                    </Box>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Mejores Movimientos */}
                <Typography variant="h6" gutterBottom>
                    <EmojiEventsIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    Mejores Movimientos
                </Typography>

                {analisis && analisis.movimientos && analisis.movimientos.length > 0 ? (
                    <List dense>
                        {analisis.movimientos.slice(0, 5).map((mov, index) => (
                            <ListItem
                                key={index}
                                sx={{
                                    bgcolor: index === 0 ? 'action.selected' : 'transparent',
                                    borderRadius: 1,
                                    mb: 0.5,
                                }}
                            >
                                <ListItemText
                                    primary={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Chip
                                                label={index + 1}
                                                size="small"
                                                color={index === 0 ? 'primary' : 'default'}
                                            />
                                            <Typography variant="body1" fontWeight="bold">
                                                {mov.san}
                                            </Typography>
                                        </Box>
                                    }
                                    secondary={`Probabilidad: ${(mov.probVictoria * 100).toFixed(2)}%`}
                                />
                            </ListItem>
                        ))}
                    </List>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        Haz un movimiento para ver el análisis
                    </Typography>
                )}

                {/* Predicción Fantasma */}
                {fantasma && (
                    <>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6" gutterBottom>
                            👻 Predicción Fantasma
                        </Typography>
                        <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 2 }}>
                            <Typography variant="body2" gutterBottom>
                                <strong>Tu mejor movimiento:</strong> {fantasma.movimientoUsuario?.san}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                Probabilidad: {(fantasma.movimientoUsuario?.probVictoria * 100).toFixed(2)}%
                            </Typography>

                            {fantasma.respuestaOponente && (
                                <>
                                    <Typography variant="body2" gutterBottom sx={{ mt: 1 }}>
                                        <strong>Respuesta esperada:</strong> {fantasma.respuestaOponente.san}
                                    </Typography>
                                    <Typography variant="body2" color="primary" fontWeight="bold">
                                        Secuencia: {fantasma.secuencia.join(' → ')}
                                    </Typography>
                                </>
                            )}
                        </Box>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
