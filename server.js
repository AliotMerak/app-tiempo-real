const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
    cors: { origin: "*" } // Permite conexiones externas
});

const PORT = process.env.PORT || 3000;

// Arreglo en memoria RAM para guardar datos temporalmente
let datosTemporales = [];

// Servir la página web principal
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Configuración de WebSockets en tiempo real
io.on('connection', (socket) => {
    console.log('Un usuario se ha conectado');

    // Al conectarse, enviamos al usuario todos los datos acumulados hasta el momento
    socket.emit('cargarDatos', datosTemporales);

    // Escuchar cuando alguien sube un nuevo dato
    socket.on('nuevoDato', (texto) => {
        const dato = {
            id: Date.now(),
            contenido: texto,
            fecha: new Date().toLocaleTimeString()
        };
        datosTemporales.push(dato); // Guardar en RAM

        // Reenviar el nuevo dato a TODOS los usuarios conectados al mismo tiempo
        io.emit('compartirDato', dato);
    });

    socket.on('disconnect', () => {
        console.log('Un usuario se ha desconectado');
    });
});

http.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});