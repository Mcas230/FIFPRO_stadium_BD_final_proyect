
const express = require("express");
const path = require("path");
require("dotenv").config();

const { Pool } = require("pg");

const app = express();

// Conexión con PostgreSQL en Neon
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Página principal
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Archivos estáticos para desarrollo local
if (process.env.NODE_ENV !== "production") {
    app.use(express.static(path.join(__dirname, "public")));
}

// Ruta de comprobación del servidor
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FIFPRO API funcionando correctamente",
        timestamp: new Date().toISOString()
    });
});

// Comprobación de conexión con Neon
app.get("/api/db-test", async (req, res) => {
    try {
        if (!process.env.DATABASE_URL) {
            return res.status(500).json({
                success: false,
                message: "DATABASE_URL no está configurada"
            });
        }

        const result = await pool.query(
            "SELECT NOW() AS server_time, current_database() AS database_name"
        );

        res.status(200).json({
            success: true,
            message: "Conexión con Neon establecida correctamente",
            database: result.rows[0].database_name,
            serverTime: result.rows[0].server_time
        });
    } catch (error) {
        console.error("Error de conexión con Neon:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo conectar con la base de datos"
        });
    }
});

// Ruta para recursos inexistentes de la API
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint no encontrado"
    });
});

// Manejo general de errores
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Error interno del servidor"
    });
});

// Servidor local
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`FIFPRO funcionando en http://localhost:${PORT}`);
    });
}

// Exportación para Vercel
module.exports = app;
