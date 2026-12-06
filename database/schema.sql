
-- =============================================
-- FIFPRO - Sistema de gestion de estadio
-- Esquema inicial de base de datos
-- PostgreSQL - Neon
-- =============================================

-- 1. ESTADIO
CREATE TABLE estadio (
    id_estadio INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL,
    direccion VARCHAR NOT NULL,
    ciudad VARCHAR NOT NULL
);

-- 2. LOCALIDAD
CREATE TABLE localidad (
    id_localidad INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_estadio INTEGER NOT NULL,
    nombre VARCHAR NOT NULL,
    tipo VARCHAR NOT NULL,
    capacidad INTEGER NOT NULL,

    CONSTRAINT fk_localidad_estadio
        FOREIGN KEY (id_estadio)
        REFERENCES estadio(id_estadio),

    CONSTRAINT chk_localidad_capacidad
        CHECK (capacidad >= 0)
);

-- 3. EQUIPO
CREATE TABLE equipo (
    id_equipo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL,
    ciudad VARCHAR NOT NULL,
    pais VARCHAR NOT NULL,
    sigla VARCHAR NOT NULL
);

-- 4. JUGADOR
CREATE TABLE jugador (
    id_jugador INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_equipo INTEGER NOT NULL,
    nombres VARCHAR NOT NULL,
    apellidos VARCHAR NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    posicion VARCHAR NOT NULL,
    numero_camiseta INTEGER NOT NULL,

    CONSTRAINT fk_jugador_equipo
        FOREIGN KEY (id_equipo)
        REFERENCES equipo(id_equipo)
);

-- 5. TORNEO
CREATE TABLE torneo (
    id_torneo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL,
    temporada VARCHAR NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado VARCHAR NOT NULL
);

-- 6. PARTIDO
CREATE TABLE partido (
    id_partido INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_torneo INTEGER,
    id_estadio INTEGER NOT NULL,
    id_equipo_local INTEGER NOT NULL,
    id_equipo_visitante INTEGER NOT NULL,
    fecha_hora TIMESTAMP NOT NULL,
    tipo_partido VARCHAR NOT NULL,
    goles_local INTEGER,
    goles_visitante INTEGER,
    estado VARCHAR NOT NULL,

    CONSTRAINT fk_partido_torneo
        FOREIGN KEY (id_torneo)
        REFERENCES torneo(id_torneo),

    CONSTRAINT fk_partido_estadio
        FOREIGN KEY (id_estadio)
        REFERENCES estadio(id_estadio),

    CONSTRAINT fk_partido_equipo_local
        FOREIGN KEY (id_equipo_local)
        REFERENCES equipo(id_equipo),

    CONSTRAINT fk_partido_equipo_visitante
        FOREIGN KEY (id_equipo_visitante)
        REFERENCES equipo(id_equipo),

    CONSTRAINT chk_partido_equipos_distintos
        CHECK (id_equipo_local <> id_equipo_visitante),

    CONSTRAINT chk_partido_goles_local
        CHECK (goles_local IS NULL OR goles_local >= 0),

    CONSTRAINT chk_partido_goles_visitante
        CHECK (goles_visitante IS NULL OR goles_visitante >= 0)
);
