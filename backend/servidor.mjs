import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import rutasAPI from './api-crud/rutas/rutasAPI.mjs';
import { conectarMongoDB } from './api-crud/configuraciones/conexion.mongodb.mjs';
import { comprobarClavesJwt } from './api-crud/utilidades/util.jwt.mjs';
import { cargarDatosIniciales } from './scripts/cargar-datos-iniciales.mjs';

const PUERTO = Number(process.env.PORT) || 3000;
const PRODUCCION = process.env.NODE_ENV === 'production';

const servidor = express();

// CORS solo hace falta cuando el frontend local usa otro puerto.
if (!PRODUCCION) {
    servidor.use(cors({
        origin: 'http://localhost:4321',
        credentials: true
    }));
}

servidor.use(express.json());
servidor.use(cookieParser());

// En Render usamos un único origen: /api para el backend y el resto para Astro.
if (PRODUCCION) {
    servidor.use('/api', rutasAPI);

    const rutaFrontend = resolve(dirname(fileURLToPath(import.meta.url)), '../frontend/dist');
    servidor.use(express.static(rutaFrontend));
} else {
    // Conservar las rutas originales al desarrollar localmente.
    servidor.use(rutasAPI);

    servidor.get('/', (peticion, respuesta) => {
        respuesta.send('Servidor funcionando correctamente');
    });
}

// Conectar MongoDB antes de iniciar el servidor
async function iniciarServidor() {
    try {
        if (PRODUCCION) {
            comprobarClavesJwt();
        }

        await conectarMongoDB();

        // Para cargar una sola vez el catálogo de muestra en Atlas.
        if (PRODUCCION && process.env.CARGAR_DATOS_INICIALES === 'true') {
            await cargarDatosIniciales();
        }

        servidor.listen(PUERTO, '0.0.0.0', () => {
            console.log(`Servidor escuchando en el puerto ${PUERTO}`);
        });

    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

iniciarServidor();
