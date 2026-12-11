import { readFile } from 'node:fs/promises';
import { obtenerBaseDatos } from '../api-crud/configuraciones/conexion.mongodb.mjs';

// Esta carga es solo para los productos y servicios de muestra del trabajo práctico.
// No modifica clientes, usuarios, turnos ni órdenes.
export async function cargarDatosIniciales() {
    const db = obtenerBaseDatos();

    for (const nombre of ['productos', 'servicios']) {
        const coleccion = db.collection(nombre);
        const cantidadActual = await coleccion.countDocuments();

        // Si ya hay datos, no se agregan ni se reemplazan registros.
        if (cantidadActual > 0) {
            console.log(`${nombre}: ya hay ${cantidadActual} registros, no se importa nada.`);
            continue;
        }

        const rutaArchivo = new URL(`../api-crud/datos/${nombre}.json`, import.meta.url);
        const contenido = await readFile(rutaArchivo, 'utf8');
        const registros = JSON.parse(contenido);

        if (
            !Array.isArray(registros) ||
            registros.length === 0 ||
            registros.some(registro => !Number.isSafeInteger(registro.id)) ||
            new Set(registros.map(registro => registro.id)).size !== registros.length
        ) {
            throw new Error(`Los datos iniciales de ${nombre} no son válidos.`);
        }

        await coleccion.createIndex({ id: 1 }, { unique: true });
        await coleccion.insertMany(registros);

        console.log(`${nombre}: se cargaron ${registros.length} registros de muestra.`);
    }
}
