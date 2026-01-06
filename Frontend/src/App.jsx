import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Box, Button } from '@mui/material';
import ChessApp from './ChessApp';
import DevPage from './pages/DevPage';

export default function App() {
    return (
        <BrowserRouter>
            {/* Barra de navegación para desarrollo */}
            <Box sx={{
                position: 'fixed',
                top: 10,
                right: 10,
                zIndex: 1000,
                display: 'flex',
                gap: 1
            }}>
                <Button
                    component={Link}
                    to="/"
                    variant="outlined"
                    size="small"
                >
                    App
                </Button>
                <Button
                    component={Link}
                    to="/dev"
                    variant="outlined"
                    size="small"
                    color="secondary"
                >
                    Dev
                </Button>
            </Box>

            {/* Rutas */}
            <Routes>
                <Route path="/" element={<ChessApp />} />
                <Route path="/dev" element={<DevPage />} />
            </Routes>
        </BrowserRouter>
    );
}
