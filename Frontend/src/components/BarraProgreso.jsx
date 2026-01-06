import { Box, LinearProgress, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledLinearProgress = styled(LinearProgress)(({ theme, value }) => {
    // Determinar color basado en el valor
    let color;
    if (value < 33) {
        color = theme.palette.error.main; // Rojo
    } else if (value < 67) {
        color = theme.palette.warning.main; // Amarillo
    } else {
        color = theme.palette.success.main; // Verde
    }

    return {
        height: 24,
        borderRadius: 12,
        backgroundColor: theme.palette.grey[200],
        '& .MuiLinearProgress-bar': {
            borderRadius: 12,
            backgroundColor: color,
            transition: 'all 0.5s ease-in-out',
        },
    };
});

export default function BarraProgreso({ probabilidad, jugador, label }) {
    const porcentaje = (probabilidad * 100).toFixed(2);

    return (
        <Box sx={{ width: '100%', mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">
                    {label || jugador}
                </Typography>
                <Typography variant="body2" fontWeight="bold">
                    {porcentaje}%
                </Typography>
            </Box>
            <StyledLinearProgress
                variant="determinate"
                value={parseFloat(porcentaje)}
            />
        </Box>
    );
}
