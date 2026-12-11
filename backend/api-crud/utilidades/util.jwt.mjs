import jwt from 'jsonwebtoken';
import { readFileSync } from 'node:fs';
import { createPrivateKey, createPublicKey } from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

// En la PC se usan archivos de claves. En Render se cargan como variables privadas.
function obtenerClave(nombreVariable, nombreArchivo) {
    const claveBase64 = process.env[nombreVariable];

    if (claveBase64) {
        return Buffer.from(claveBase64.trim(), 'base64').toString('utf8');
    }

    const rutaArchivo = process.env[nombreArchivo];

    if (rutaArchivo) {
        return readFileSync(rutaArchivo, 'utf8');
    }

    throw new Error(`Falta configurar ${nombreVariable} o ${nombreArchivo}`);
}

// Comprobar las claves al iniciar para detectar errores de configuración.
export function comprobarClavesJwt() {
    createPrivateKey(obtenerClave('RSA_CLAVE_PRIVADA_B64', 'RSA_CLAVE_PRIVADA'));
    createPublicKey(obtenerClave('RSA_CLAVE_PUBLICA_B64', 'RSA_CLAVE_PUBLICA'));
}

// Crear el token de acceso.
export function firmarToken(datos) {
    return jwt.sign(
        datos,
        obtenerClave('RSA_CLAVE_PRIVADA_B64', 'RSA_CLAVE_PRIVADA'),
        {
            algorithm: 'RS256',
            expiresIn: '30d'
        }
    );
}

// Comprobar la firma y los datos del token.
export function verificarToken(token) {
    return jwt.verify(
        token,
        obtenerClave('RSA_CLAVE_PUBLICA_B64', 'RSA_CLAVE_PUBLICA'),
        {
            algorithms: ['RS256']
        }
    );
}
