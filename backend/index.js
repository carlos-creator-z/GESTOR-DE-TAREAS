import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import tasksRouter from './routes/createTask.js';
import mongoose from 'mongoose';
import { globalErrorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================== MONGODB ========================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Conexión a MongoDB exitosa'))
    .catch(err => console.error('Error al conectar a MongoDB:', err));

// ======================== MIDDLEWARES BASE ========================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================== LOGGER DE AUDITORÍA ========================
app.use((req, res, next) => {
    const fecha = new Date().toISOString();
    res.on('finish', () => {
        console.log(`[${fecha}] MÉTODO: ${req.method} | RUTA: ${req.path} | IP: ${req.ip} | STATUS: ${res.statusCode}`);
    });
    next();
});

// ======================== RUTAS ========================
app.use('/api/tasks', tasksRouter);

// ======================== ARCHIVOS ESTÁTICOS ========================
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ======================== ERROR HANDLER GLOBAL ========================
// Debe ir siempre de último, después de todas las rutas
app.use(globalErrorHandler);

// ======================== SERVIDOR ========================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});