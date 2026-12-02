require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const conexion = require("./db"); // Importamos la conexiÃ³n creada en db.js
const { Resena } = require("./mongo"); // Importamos el modelo de reseñas de mongo.js
const { subirImagenCloudinary } = require("./cloudinary"); // Importamos la funciÃ³n para subir imÃ¡genes a Cloudinary

const app = express();
const frontendPath = path.join(__dirname, "../Frontend");

// Middlewares globales
app.use(cors()); // Permitir peticiones desde el frontend

// Aplicamos el lÃ­mite de tamaÃ±o de 10MB para las solicitudes entrantes, especialmente Ãºtil para subir imÃ¡genes en Base64
app.use(express.json({ limit: "10mb" })); // Habilitar la lectura de datos en formato JSON en el cuerpo (req.body)

// Verificar que la tabla 'productos' en MySQL tenga la columna imagen_url

let columnaIdProducto = "idProducto";
const esquemaProductosListo = new Promise((resolve, reject) => {
    conexion.query("SHOW COLUMNS FROM Productos", (error, columnas) => {
        if (error) return reject(error);

        const nombres = new Set(columnas.map((columna) => columna.Field));
        if (nombres.has("id")) columnaIdProducto = "id";
        if (nombres.has("imagen_url")) return resolve();

        conexion.query("ALTER TABLE Productos ADD COLUMN imagen_url VARCHAR(500) DEFAULT NULL", (errorAlter) => {
            if (errorAlter) return reject(errorAlter);
            console.log("Columna imagen_url agregada a Productos.");
            resolve();
        });
    });
});




app.use(express.static(frontendPath));

// Ruta principal para servir la app web
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// 1. Obtener todos los productos (READ)
app.get("/productos", (req, res) => {
    const sql = `SELECT ${columnaIdProducto} AS id, nombre, precio, stock, imagen_url FROM Productos`;

    conexion.query(sql, (error, resultados) => {
        if (error) {
            console.error("Error al consultar:", error);
            return res.status(500).json({ mensaje: "Error al consultar los productos" });
        }
        // Retornamos el array de productos como JSON al cliente
        res.json(resultados);
    });
});

// 2. Crear un nuevo producto (CREATE)
app.post("/productos", async (req, res) => {
    try {
        const { nombre, precio, stock, imagenBase64, imagen_url } = req.body;
        let urlImagenFinal = imagen_url || null

        // Si el usuario seleccionÃ³ un achivo de imagen la subimos a cloudinary
        if (imagenBase64) {
            urlImagenFinal = await subirImagenCloudinary(imagenBase64);
        }

        // Consulta parametrizada con '?' para prevenir inyecciÃ³n SQL
        const sql = "INSERT INTO Productos (nombre, precio, stock, imagen_url) VALUES (?, ?, ?, ?)";
        const valores = [nombre, precio, stock, urlImagenFinal];

        conexion.query(sql, valores, (error, resultado) => {
            if (error) {
                console.error("Error al insertar:", error);
                return res.status(500).json({ mensaje: "Error al crear el producto" });
            }

            res.status(201).json({
                mensaje: "Producto creado correctamente",
                id: resultado.insertId,
            });
        });
    } catch (error) {
        console.error("Error al subir la imagen o crear producto:", error.message);
        res.status(500).json({ mensaje: "Error al subir la imagen a Cloudinary" });
    }
});

// 3. Actualizar un producto existente (UPDATE)
app.put("/productos/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { nombre, precio, stock, imagenBase64, imagen_url } = req.body;
        let urlImagenFinal = imagen_url || null;

        // Si el usuario escogiÃ³ una nueva imagen al editar, la subimos a Cloudinary y reemplazamos el enlace 
        if (imagenBase64) {
            urlImagenFinal = await subirImagenCloudinary(imagenBase64);
        }

        const sql = `UPDATE Productos SET nombre = ?, precio = ?, stock = ?, imagen_url = COALESCE(?, imagen_url) WHERE ${columnaIdProducto} = ?`;
        const valores = [nombre, precio, stock, urlImagenFinal, id];

        conexion.query(sql, valores, (error, resultado) => {
            if (error) {
                console.error("Error al actualizar:", error);
                return res.status(500).json({ mensaje: "Error al actualizar el producto" });
            }
            res.json({
                mensaje: "Producto actualizado correctamente",
                imagen_url: urlImagenFinal,
            });
        });
    } catch (error) {
        console.error("Error al actualizar el producto:", error.message);
        res.status(500).json({ mensaje: "Error al actualizar el producto" });
    }
});

// 4. Eliminar un producto (DELETE)
app.delete("/productos/:id", (req, res) => {
    const id = req.params.id;
    const sql = `DELETE FROM Productos WHERE ${columnaIdProducto} = ?`;

    conexion.query(sql, [id], (error, resultado) => {
        if (error) {
            console.error("Error al eliminar:", error);
            return res.status(500).json({ mensaje: "Error al eliminar el producto" });
        }
        res.json({ mensaje: "Producto eliminado correctamente" });
    });
});

// ==========================================
// RUTAS DE CONTACTO
// ==========================================

// 5. Registrar un nuevo mensaje de contacto (POST)
app.post("/contacto", (req, res) => {
    const { nombre, email, asunto, mensaje } = req.body;

    // ValidaciÃ³n bÃ¡sica de campos requeridos
    if (!nombre || !email || !asunto || !mensaje) {
        return res.status(400).json({ mensaje: "Todos los campos son obligatorios" });
    }

    const sql = "INSERT INTO Mensajes (nombre, correo, asunto, mensaje) VALUES (?, ?, ?, ?)";
    const valores = [nombre, email, asunto, mensaje];

    conexion.query(sql, valores, (error, resultado) => {
        if (error) {
            console.error("Error al guardar mensaje de contacto:", error);
            return res.status(500).json({ mensaje: "Error al registrar el mensaje de contacto" });
        }

        res.status(201).json({
            mensaje: "Mensaje de contacto enviado con Ã©xito",
            id: resultado.insertId,
        });
    });
});

// 6. Consultar todos los mensajes de contacto (GET)
app.get("/contacto", (req, res) => {
    const sql = "SELECT idMensaje AS id, nombre, correo, asunto, mensaje, fechaHora AS fecha_registro FROM Mensajes ORDER BY fechaHora DESC";

    conexion.query(sql, (error, resultados) => {
        if (error) {
            console.error("Error al consultar mensajes de contacto:", error);
            return res.status(500).json({ mensaje: "Error al consultar los mensajes de contacto" });
        }
        res.json(resultados);
    });
});

// 7. Eliminar un mensaje de contacto (DELETE)
app.delete("/contacto/:id", (req, res) => {
    const id = req.params.id;
    const sql = "DELETE FROM Mensajes WHERE idMensaje = ?";

    conexion.query(sql, [id], (error, resultado) => {
        if (error) {
            console.error("Error al eliminar mensaje de contacto:", error);
            return res.status(500).json({ mensaje: "Error al eliminar el mensaje de contacto" });
        }
        res.json({ mensaje: "Mensaje eliminado correctamente" });
    });
});

// RUTAS DE RESEÑAS DE PRODUCTOS (MONGODB - NoSQL)

function normalizarDatosResena(cuerpo = {}) {
    const datos = cuerpo && typeof cuerpo === "object" ? cuerpo : {};
    const detalles = datos.detalles && typeof datos.detalles === "object"
        ? datos.detalles
        : {};

    return {
        producto: typeof datos.producto === "string" ? datos.producto.trim() : "",
        cliente: typeof datos.cliente === "string" ? datos.cliente.trim() : "",
        calificacion: Number(datos.calificacion),
        comentario: typeof datos.comentario === "string" ? datos.comentario.trim() : "",
        etiquetas: Array.isArray(datos.etiquetas)
            ? datos.etiquetas
                .filter((etiqueta) => typeof etiqueta === "string")
                .map((etiqueta) => etiqueta.trim())
                .filter(Boolean)
            : [],
        detalles: {
            pros: typeof detalles.pros === "string" ? detalles.pros.trim() : "",
            contras: typeof detalles.contras === "string" ? detalles.contras.trim() : ""
        }
    };
}

function datosResenaValidos({ producto, cliente, calificacion, comentario }) {
    return Boolean(
        producto &&
        cliente &&
        comentario &&
        Number.isInteger(calificacion) &&
        calificacion >= 1 &&
        calificacion <= 5
    );
}

// 8. Obtener todas las reseñas de productos (READ)
app.get("/resenas", async (req, res) => {
    try {
        const resenas = await Resena.find().sort({ fecha: -1 }); // Ordenar por fecha descendente
        res.json(resenas);
    } catch (error) {
        console.error("Error al consultar reseñas:", error);
        res.status(500).json({ mensaje: "Error al consultar las reseñas" });
    }
});

// 9. Crear una nueva reseña de producto (CREATE)
app.post("/resenas", async (req, res) => {
    try {
        const datosResena = normalizarDatosResena(req.body);

        if (!datosResenaValidos(datosResena)) {
            return res.status(400).json({
                mensaje: "Producto, cliente, comentario y una calificación entera entre 1 y 5 son obligatorios"
            });
        }

        const nuevaResena = new Resena(datosResena);
        const resenaGuardada = await nuevaResena.save();
        res.status(201).json({
            mensaje: "Reseña registrada correctamente",
            id: resenaGuardada._id,
            documento: resenaGuardada
        });
    } catch (error) {
        console.error("Error al crear reseña:", error);
        res.status(500).json({ mensaje: "Error al guardar la reseña" });
    }
});

// 10. Actualizar una reseña existente (UPDATE)
app.put("/resenas/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const datosResena = normalizarDatosResena(req.body);

        if (!datosResenaValidos(datosResena)) {
            return res.status(400).json({
                mensaje: "Producto, cliente, comentario y una calificación entera entre 1 y 5 son obligatorios"
            });
        }

        const resenaActualizada = await Resena.findByIdAndUpdate(
            id,
            datosResena,
            { new: true, runValidators: true } // Devuelve el documento actualizado y ejecuta validaciones
        );

        if (!resenaActualizada) {
            return res.status(404).json({ mensaje: "Reseña no encontrada" });
        }

        res.json({ mensaje: "Reseña actualizada correctamente", documento: resenaActualizada });
    } catch (error) {
        console.error("Error al actualizar reseña:", error);
        res.status(500).json({ mensaje: "Error al actualizar la reseña" });
    }
});

// 11. Eliminar una reseña (DELETE)
app.delete("/resenas/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const resenaEliminada = await Resena.findByIdAndDelete(id);

        if (!resenaEliminada) {
            return res.status(404).json({ mensaje: "Reseña no encontrada" });
        }

        res.json({ mensaje: "Reseña eliminada correctamente", documento: resenaEliminada });
    } catch (error) {
        console.error("Error al eliminar reseña:", error);
        res.status(500).json({ mensaje: "Error al eliminar la reseña" });
    }
});

// Iniciar servidor en el puerto 3000
const PORT = process.env.PORT || 3000;
esquemaProductosListo
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor listo en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("ERROR COMPLETO:", error);
        process.exitCode = 1;
    });

