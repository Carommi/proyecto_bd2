require("dotenv").config();
const cloudinary = require("cloudinary").v2;

// CONFIGURACIÓN DEL ALMACENAMIENTO EN LA NUBE
// Usamos .trim() para eliminar espacios en blanco al inicio y al final de las variables de entorno
const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

// Recibe una imagen en formato Base64 desde el frontend, la sube a cloudinary
// en la carpeta "miTienda_productos" y devuelve la URL de la imagen subida (https)

async function subirImagenCloudinary(imagenBase64) {
    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Faltan las credenciales de Cloudinary");
    }
    // Detectar si el API Secret se copió truncada o incompleta "..."
    if (apiSecret.includes("...")) {
        throw new Error("El API Secret de Cloudinary parece estar incompleto o truncado. Por favor, verifica tu archivo .env");
    }

    const resultado = await cloudinary.uploader.upload(imagenBase64, { folder: "miTienda_productos", resource_type: "image" });
    return resultado.secure_url; // Devuelve la URL segura (https) de la imagen subida
}

module.exports = { cloudinary, subirImagenCloudinary };