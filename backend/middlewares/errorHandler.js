export const globalErrorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Error en la solicitud';

    // Error de llave duplicada en MongoDB (ej: tarea con mismo nombre)
    if (err.code === 11000) {
        statusCode = 409;
        message = 'Ya existe una tarea con el mismo nombre';
    }

    // Error de validación de Mongoose (campos requeridos faltantes o enum inválido)
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Todos los campos son obligatorios';
    }

    // ID de MongoDB mal formado
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'El ID proporcionado no es válido';
    }

    res.status(statusCode).json({
        error: true,
        success: false,
        message: message
    });
};