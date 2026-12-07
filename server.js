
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



// ==========================================
// MÓDULO DE EQUIPOS - CRUD
// ==========================================

// Consultar todos los equipos
app.get("/api/equipos", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id_equipo, nombre, ciudad, pais, sigla
            FROM equipo
            ORDER BY id_equipo ASC
        `);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error al consultar equipos:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudieron consultar los equipos"
        });
    }
});

// Consultar un equipo por ID
app.get("/api/equipos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del equipo no es válido"
            });
        }

        const result = await pool.query(
            `SELECT id_equipo, nombre, ciudad, pais, sigla
             FROM equipo
             WHERE id_equipo = $1`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El equipo no existe"
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al consultar equipo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo consultar el equipo"
        });
    }
});

// Registrar un equipo
app.post("/api/equipos", async (req, res) => {
    try {
        const { nombre, ciudad, pais, sigla } = req.body;

        const values = [nombre, ciudad, pais, sigla];

        if (values.some(value =>
            typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "Todos los campos son obligatorios"
            });
        }

        const result = await pool.query(
            `INSERT INTO equipo (nombre, ciudad, pais, sigla)
             VALUES ($1, $2, $3, $4)
             RETURNING id_equipo, nombre, ciudad, pais, sigla`,
            [
                nombre.trim(),
                ciudad.trim(),
                pais.trim(),
                sigla.trim().toUpperCase()
            ]
        );

        res.status(201).json({
            success: true,
            message: "Equipo registrado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al registrar equipo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo registrar el equipo"
        });
    }
});

// Actualizar un equipo
app.put("/api/equipos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, ciudad, pais, sigla } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del equipo no es válido"
            });
        }

        const values = [nombre, ciudad, pais, sigla];

        if (values.some(value =>
            typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "Todos los campos son obligatorios"
            });
        }

        const result = await pool.query(
            `UPDATE equipo
             SET nombre = $1,
                 ciudad = $2,
                 pais = $3,
                 sigla = $4
             WHERE id_equipo = $5
             RETURNING id_equipo, nombre, ciudad, pais, sigla`,
            [
                nombre.trim(),
                ciudad.trim(),
                pais.trim(),
                sigla.trim().toUpperCase(),
                id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El equipo no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Equipo actualizado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al actualizar equipo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo actualizar el equipo"
        });
    }
});

// Eliminar un equipo
app.delete("/api/equipos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del equipo no es válido"
            });
        }

        const result = await pool.query(
            `DELETE FROM equipo
             WHERE id_equipo = $1
             RETURNING id_equipo`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El equipo no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Equipo eliminado correctamente"
        });
    } catch (error) {
        console.error("Error al eliminar equipo:", error.message);

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "No se puede eliminar este equipo porque tiene jugadores o partidos relacionados"
            });
        }

        res.status(500).json({
            success: false,
            message: "No se pudo eliminar el equipo"
        });
    }
});


// ==========================================
// MÓDULO DE JUGADORES - CRUD
// ==========================================

// Consultar todos los jugadores con su equipo
app.get("/api/jugadores", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                j.id_jugador,
                j.id_equipo,
                j.nombres,
                j.apellidos,
                j.fecha_nacimiento,
                j.posicion,
                j.numero_camiseta,
                e.nombre AS nombre_equipo
            FROM jugador j
            INNER JOIN equipo e ON j.id_equipo = e.id_equipo
            ORDER BY j.id_jugador ASC
        `);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error al consultar jugadores:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudieron consultar los jugadores"
        });
    }
});

// Consultar un jugador por ID
app.get("/api/jugadores/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del jugador no es válido"
            });
        }

        const result = await pool.query(`
            SELECT
                j.id_jugador,
                j.id_equipo,
                j.nombres,
                j.apellidos,
                j.fecha_nacimiento,
                j.posicion,
                j.numero_camiseta,
                e.nombre AS nombre_equipo
            FROM jugador j
            INNER JOIN equipo e ON j.id_equipo = e.id_equipo
            WHERE j.id_jugador = $1
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El jugador no existe"
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al consultar jugador:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo consultar el jugador"
        });
    }
});

// Registrar un jugador
app.post("/api/jugadores", async (req, res) => {
    try {
        const {
            id_equipo,
            nombres,
            apellidos,
            fecha_nacimiento,
            posicion,
            numero_camiseta
        } = req.body;

        if (
            !Number.isInteger(Number(id_equipo)) ||
            Number(id_equipo) <= 0 ||
            !nombres?.trim() ||
            !apellidos?.trim() ||
            !fecha_nacimiento ||
            !posicion?.trim() ||
            !Number.isInteger(Number(numero_camiseta)) ||
            Number(numero_camiseta) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Verifica todos los campos del jugador"
            });
        }

        const result = await pool.query(`
            INSERT INTO jugador (
                id_equipo, nombres, apellidos,
                fecha_nacimiento, posicion, numero_camiseta
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [
            Number(id_equipo),
            nombres.trim(),
            apellidos.trim(),
            fecha_nacimiento,
            posicion.trim(),
            Number(numero_camiseta)
        ]);

        res.status(201).json({
            success: true,
            message: "Jugador registrado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al registrar jugador:", error.message);

        if (error.code === "23503") {
            return res.status(400).json({
                success: false,
                message: "El equipo seleccionado no existe"
            });
        }

        res.status(500).json({
            success: false,
            message: "No se pudo registrar el jugador"
        });
    }
});

// Actualizar un jugador
app.put("/api/jugadores/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            id_equipo,
            nombres,
            apellidos,
            fecha_nacimiento,
            posicion,
            numero_camiseta
        } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del jugador no es válido"
            });
        }

        if (
            !Number.isInteger(Number(id_equipo)) ||
            Number(id_equipo) <= 0 ||
            !nombres?.trim() ||
            !apellidos?.trim() ||
            !fecha_nacimiento ||
            !posicion?.trim() ||
            !Number.isInteger(Number(numero_camiseta)) ||
            Number(numero_camiseta) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Verifica todos los campos del jugador"
            });
        }

        const result = await pool.query(`
            UPDATE jugador
            SET
                id_equipo = $1,
                nombres = $2,
                apellidos = $3,
                fecha_nacimiento = $4,
                posicion = $5,
                numero_camiseta = $6
            WHERE id_jugador = $7
            RETURNING *
        `, [
            Number(id_equipo),
            nombres.trim(),
            apellidos.trim(),
            fecha_nacimiento,
            posicion.trim(),
            Number(numero_camiseta),
            id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El jugador no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Jugador actualizado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al actualizar jugador:", error.message);

        if (error.code === "23503") {
            return res.status(400).json({
                success: false,
                message: "El equipo seleccionado no existe"
            });
        }

        res.status(500).json({
            success: false,
            message: "No se pudo actualizar el jugador"
        });
    }
});

// Eliminar un jugador
app.delete("/api/jugadores/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del jugador no es válido"
            });
        }

        const result = await pool.query(`
            DELETE FROM jugador
            WHERE id_jugador = $1
            RETURNING id_jugador
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El jugador no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Jugador eliminado correctamente"
        });
    } catch (error) {
        console.error("Error al eliminar jugador:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo eliminar el jugador"
        });
    }
});



// ==========================================
// MÓDULO DE TORNEOS - CRUD
// ==========================================

// Consultar todos los torneos
app.get("/api/torneos", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id_torneo,
                nombre,
                temporada,
                fecha_inicio,
                fecha_fin,
                estado
            FROM torneo
            ORDER BY id_torneo ASC
        `);

        res.status(200).json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error al consultar torneos:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudieron consultar los torneos"
        });
    }
});

// Consultar un torneo por ID
app.get("/api/torneos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del torneo no es válido"
            });
        }

        const result = await pool.query(`
            SELECT *
            FROM torneo
            WHERE id_torneo = $1
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El torneo no existe"
            });
        }

        res.status(200).json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al consultar torneo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo consultar el torneo"
        });
    }
});

// Registrar un torneo
app.post("/api/torneos", async (req, res) => {
    try {
        const {
            nombre,
            temporada,
            fecha_inicio,
            fecha_fin,
            estado
        } = req.body;

        if (
            typeof nombre !== "string" || !nombre.trim() ||
            typeof temporada !== "string" || !temporada.trim() ||
            typeof estado !== "string" || !estado.trim() ||
            !fecha_inicio ||
            !fecha_fin ||
            Number.isNaN(Date.parse(fecha_inicio)) ||
            Number.isNaN(Date.parse(fecha_fin)) ||
            fecha_fin < fecha_inicio
        ) {
            return res.status(400).json({
                success: false,
                message: "Verifica los campos y las fechas del torneo"
            });
        }

        const result = await pool.query(`
            INSERT INTO torneo (
                nombre, temporada, fecha_inicio, fecha_fin, estado
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            nombre.trim(),
            temporada.trim(),
            fecha_inicio,
            fecha_fin,
            estado.trim()
        ]);

        res.status(201).json({
            success: true,
            message: "Torneo registrado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al registrar torneo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo registrar el torneo"
        });
    }
});

// Actualizar un torneo
app.put("/api/torneos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            temporada,
            fecha_inicio,
            fecha_fin,
            estado
        } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del torneo no es válido"
            });
        }

        if (
            typeof nombre !== "string" || !nombre.trim() ||
            typeof temporada !== "string" || !temporada.trim() ||
            typeof estado !== "string" || !estado.trim() ||
            !fecha_inicio ||
            !fecha_fin ||
            Number.isNaN(Date.parse(fecha_inicio)) ||
            Number.isNaN(Date.parse(fecha_fin)) ||
            fecha_fin < fecha_inicio
        ) {
            return res.status(400).json({
                success: false,
                message: "Verifica los campos y las fechas del torneo"
            });
        }

        const result = await pool.query(`
            UPDATE torneo
            SET
                nombre = $1,
                temporada = $2,
                fecha_inicio = $3,
                fecha_fin = $4,
                estado = $5
            WHERE id_torneo = $6
            RETURNING *
        `, [
            nombre.trim(),
            temporada.trim(),
            fecha_inicio,
            fecha_fin,
            estado.trim(),
            id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El torneo no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Torneo actualizado correctamente",
            data: result.rows[0]
        });
    } catch (error) {
        console.error("Error al actualizar torneo:", error.message);

        res.status(500).json({
            success: false,
            message: "No se pudo actualizar el torneo"
        });
    }
});

// Eliminar un torneo
app.delete("/api/torneos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "El ID del torneo no es válido"
            });
        }

        const result = await pool.query(`
            DELETE FROM torneo
            WHERE id_torneo = $1
            RETURNING id_torneo
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "El torneo no existe"
            });
        }

        res.status(200).json({
            success: true,
            message: "Torneo eliminado correctamente"
        });
    } catch (error) {
        console.error("Error al eliminar torneo:", error.message);

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "No se puede eliminar el torneo porque tiene partidos relacionados"
            });
        }

        res.status(500).json({
            success: false,
            message: "No se pudo eliminar el torneo"
        });
    }
});



// ==========================================
// CRUD DE ESTADIOS
// ==========================================

// GET - Obtener todos los estadios
app.get("/api/estadios", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM estadio ORDER BY id_estadio"
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Error al obtener estadios:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener estadios"
    });
  }
});

// GET - Obtener un estadio
app.get("/api/estadios/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM estadio WHERE id_estadio = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Estadio no encontrado"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al obtener estadio:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener estadio"
    });
  }
});

// POST - Crear estadio
app.post("/api/estadios", async (req, res) => {
  try {
    const { nombre, direccion, ciudad } = req.body;

    if (!nombre?.trim() || !direccion?.trim() || !ciudad?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Nombre, dirección y ciudad son obligatorios"
      });
    }

    const result = await pool.query(
      `INSERT INTO estadio (nombre, direccion, ciudad)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nombre.trim(), direccion.trim(), ciudad.trim()]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al crear estadio:", error);
    res.status(500).json({
      success: false,
      message: "Error al crear estadio"
    });
  }
});

// PUT - Actualizar estadio
app.put("/api/estadios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, direccion, ciudad } = req.body;

    if (!nombre?.trim() || !direccion?.trim() || !ciudad?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Nombre, dirección y ciudad son obligatorios"
      });
    }

    const result = await pool.query(
      `UPDATE estadio
       SET nombre = $1, direccion = $2, ciudad = $3
       WHERE id_estadio = $4
       RETURNING *`,
      [nombre.trim(), direccion.trim(), ciudad.trim(), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Estadio no encontrado"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al actualizar estadio:", error);
    res.status(500).json({
      success: false,
      message: "Error al actualizar estadio"
    });
  }
});

// DELETE - Eliminar estadio
app.delete("/api/estadios/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM estadio WHERE id_estadio = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Estadio no encontrado"
      });
    }

    res.json({
      success: true,
      message: "Estadio eliminado correctamente",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al eliminar estadio:", error);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "No se puede eliminar: el estadio tiene localidades o partidos relacionados"
      });
    }

    res.status(500).json({
      success: false,
      message: "Error al eliminar estadio"
    });
  }
});



// ==========================================
// CRUD DE LOCALIDADES
// ==========================================

// GET - Obtener todas las localidades
app.get("/api/localidades", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT l.*, e.nombre AS nombre_estadio
      FROM localidad l
      INNER JOIN estadio e ON l.id_estadio = e.id_estadio
      ORDER BY l.id_localidad
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Error al obtener localidades:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener localidades"
    });
  }
});

// GET - Obtener una localidad
app.get("/api/localidades/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT l.*, e.nombre AS nombre_estadio
      FROM localidad l
      INNER JOIN estadio e ON l.id_estadio = e.id_estadio
      WHERE l.id_localidad = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Localidad no encontrada"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al obtener localidad:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener localidad"
    });
  }
});

// POST - Crear localidad
app.post("/api/localidades", async (req, res) => {
  try {
    const { id_estadio, nombre, tipo, capacidad } = req.body;

    if (
      !id_estadio ||
      !nombre?.trim() ||
      !tipo?.trim() ||
      capacidad === undefined ||
      capacidad === null ||
      capacidad === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Estadio, nombre, tipo y capacidad son obligatorios"
      });
    }

    const capacidadNumero = Number(capacidad);

    if (!Number.isInteger(capacidadNumero) || capacidadNumero < 0) {
      return res.status(400).json({
        success: false,
        message: "La capacidad debe ser un entero mayor o igual a cero"
      });
    }

    const result = await pool.query(
      `INSERT INTO localidad (id_estadio, nombre, tipo, capacidad)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id_estadio, nombre.trim(), tipo.trim(), capacidadNumero]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al crear localidad:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "El estadio seleccionado no existe"
      });
    }

    res.status(500).json({
      success: false,
      message: "Error al crear localidad"
    });
  }
});

// PUT - Actualizar localidad
app.put("/api/localidades/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { id_estadio, nombre, tipo, capacidad } = req.body;

    if (
      !id_estadio ||
      !nombre?.trim() ||
      !tipo?.trim() ||
      capacidad === undefined ||
      capacidad === null ||
      capacidad === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Estadio, nombre, tipo y capacidad son obligatorios"
      });
    }

    const capacidadNumero = Number(capacidad);

    if (!Number.isInteger(capacidadNumero) || capacidadNumero < 0) {
      return res.status(400).json({
        success: false,
        message: "La capacidad debe ser un entero mayor o igual a cero"
      });
    }

    const result = await pool.query(
      `UPDATE localidad
       SET id_estadio = $1, nombre = $2, tipo = $3, capacidad = $4
       WHERE id_localidad = $5
       RETURNING *`,
      [id_estadio, nombre.trim(), tipo.trim(), capacidadNumero, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Localidad no encontrada"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al actualizar localidad:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "El estadio seleccionado no existe"
      });
    }

    res.status(500).json({
      success: false,
      message: "Error al actualizar localidad"
    });
  }
});

// DELETE - Eliminar localidad
app.delete("/api/localidades/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM localidad WHERE id_localidad = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Localidad no encontrada"
      });
    }

    res.json({
      success: true,
      message: "Localidad eliminada correctamente",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al eliminar localidad:", error);
    res.status(500).json({
      success: false,
      message: "Error al eliminar localidad"
    });
  }
});



// ==========================================
// CRUD DE PARTIDOS
// ==========================================

// GET - Obtener todos los partidos
app.get("/api/partidos", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.*,
        el.nombre AS equipo_local,
        ev.nombre AS equipo_visitante,
        e.nombre AS nombre_estadio,
        t.nombre AS nombre_torneo
      FROM partido p
      INNER JOIN equipo el ON p.id_equipo_local = el.id_equipo
      INNER JOIN equipo ev ON p.id_equipo_visitante = ev.id_equipo
      INNER JOIN estadio e ON p.id_estadio = e.id_estadio
      LEFT JOIN torneo t ON p.id_torneo = t.id_torneo
      ORDER BY p.fecha_hora DESC
    `);

    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error("Error al obtener partidos:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener partidos"
    });
  }
});

// GET - Obtener un partido
app.get("/api/partidos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT
        p.*,
        el.nombre AS equipo_local,
        ev.nombre AS equipo_visitante,
        e.nombre AS nombre_estadio,
        t.nombre AS nombre_torneo
      FROM partido p
      INNER JOIN equipo el ON p.id_equipo_local = el.id_equipo
      INNER JOIN equipo ev ON p.id_equipo_visitante = ev.id_equipo
      INNER JOIN estadio e ON p.id_estadio = e.id_estadio
      LEFT JOIN torneo t ON p.id_torneo = t.id_torneo
      WHERE p.id_partido = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Partido no encontrado"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al obtener partido:", error);
    res.status(500).json({
      success: false,
      message: "Error al obtener partido"
    });
  }
});

// POST - Crear partido
app.post("/api/partidos", async (req, res) => {
  try {
    const {
      id_torneo,
      id_estadio,
      id_equipo_local,
      id_equipo_visitante,
      fecha_hora,
      tipo_partido,
      goles_local,
      goles_visitante,
      estado
    } = req.body;

    if (
      !id_estadio ||
      !id_equipo_local ||
      !id_equipo_visitante ||
      !fecha_hora ||
      !tipo_partido?.trim() ||
      !estado?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Completa los equipos, estadio, fecha, tipo y estado"
      });
    }

    if (Number(id_equipo_local) === Number(id_equipo_visitante)) {
      return res.status(400).json({
        success: false,
        message: "Los equipos local y visitante deben ser diferentes"
      });
    }

    const fecha = new Date(fecha_hora);

    if (Number.isNaN(fecha.getTime())) {
      return res.status(400).json({
        success: false,
        message: "La fecha y hora no son válidas"
      });
    }

    const validarGoles = (valor) =>
      valor === undefined || valor === null || valor === "" ||
      (Number.isInteger(Number(valor)) && Number(valor) >= 0);

    if (!validarGoles(goles_local) || !validarGoles(goles_visitante)) {
      return res.status(400).json({
        success: false,
        message: "Los goles deben ser enteros mayores o iguales a cero"
      });
    }

    const result = await pool.query(
      `INSERT INTO partido (
        id_torneo, id_estadio, id_equipo_local, id_equipo_visitante,
        fecha_hora, tipo_partido, goles_local, goles_visitante, estado
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        id_torneo || null,
        id_estadio,
        id_equipo_local,
        id_equipo_visitante,
        fecha_hora,
        tipo_partido.trim(),
        goles_local === "" || goles_local === undefined ? null : goles_local,
        goles_visitante === "" || goles_visitante === undefined ? null : goles_visitante,
        estado.trim()
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al crear partido:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Uno de los equipos, el estadio o el torneo seleccionado no existe"
      });
    }

    res.status(500).json({
      success: false,
      message: "Error al crear partido"
    });
  }
});

// PUT - Actualizar partido
app.put("/api/partidos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      id_torneo,
      id_estadio,
      id_equipo_local,
      id_equipo_visitante,
      fecha_hora,
      tipo_partido,
      goles_local,
      goles_visitante,
      estado
    } = req.body;

    if (
      !id_estadio ||
      !id_equipo_local ||
      !id_equipo_visitante ||
      !fecha_hora ||
      !tipo_partido?.trim() ||
      !estado?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Completa los equipos, estadio, fecha, tipo y estado"
      });
    }

    if (Number(id_equipo_local) === Number(id_equipo_visitante)) {
      return res.status(400).json({
        success: false,
        message: "Los equipos local y visitante deben ser diferentes"
      });
    }

    if (Number.isNaN(new Date(fecha_hora).getTime())) {
      return res.status(400).json({
        success: false,
        message: "La fecha y hora no son válidas"
      });
    }

    const validarGoles = (valor) =>
      valor === undefined || valor === null || valor === "" ||
      (Number.isInteger(Number(valor)) && Number(valor) >= 0);

    if (!validarGoles(goles_local) || !validarGoles(goles_visitante)) {
      return res.status(400).json({
        success: false,
        message: "Los goles deben ser enteros mayores o iguales a cero"
      });
    }

    const result = await pool.query(
      `UPDATE partido
       SET id_torneo = $1,
           id_estadio = $2,
           id_equipo_local = $3,
           id_equipo_visitante = $4,
           fecha_hora = $5,
           tipo_partido = $6,
           goles_local = $7,
           goles_visitante = $8,
           estado = $9
       WHERE id_partido = $10
       RETURNING *`,
      [
        id_torneo || null,
        id_estadio,
        id_equipo_local,
        id_equipo_visitante,
        fecha_hora,
        tipo_partido.trim(),
        goles_local === "" || goles_local === undefined ? null : goles_local,
        goles_visitante === "" || goles_visitante === undefined ? null : goles_visitante,
        estado.trim(),
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Partido no encontrado"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error al actualizar partido:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Uno de los equipos, el estadio o el torneo seleccionado no existe"
      });
    }

    res.status(500).json({
      success: false,
      message: "Error al actualizar partido"
    });
  }
});

// DELETE - Eliminar partido
app.delete("/api/partidos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM partido WHERE id_partido = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Partido no encontrado"
      });
    }

    res.json({
      success: true,
      message: "Partido eliminado correctamente",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error al eliminar partido:", error);
    res.status(500).json({
      success: false,
      message: "Error al eliminar partido"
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
