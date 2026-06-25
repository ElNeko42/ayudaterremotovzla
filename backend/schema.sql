-- ============================================================
-- AyudaTerremotoVzla - Schema PostgreSQL
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Usuarios administradores
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'admin' CHECK (rol IN ('superadmin', 'admin', 'voluntario')),
    activo BOOLEAN DEFAULT true,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Zonas/sectores afectados
CREATE TABLE IF NOT EXISTS zonas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    estado VARCHAR(100) NOT NULL,
    municipio VARCHAR(100),
    descripcion TEXT,
    nivel_afectacion VARCHAR(20) DEFAULT 'medio' CHECK (nivel_afectacion IN ('critico', 'alto', 'medio', 'bajo')),
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Estado de edificios/estructuras
CREATE TABLE IF NOT EXISTS edificios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(200) NOT NULL,
    tipo VARCHAR(50) CHECK (tipo IN ('residencial', 'comercial', 'hospital', 'escuela', 'oficina', 'otro')),
    direccion TEXT NOT NULL,
    zona_id INTEGER REFERENCES zonas(id),
    estado VARCHAR(30) NOT NULL CHECK (estado IN ('habitable', 'dañado_leve', 'dañado_grave', 'derrumbado', 'en_evaluacion')),
    personas_atrapadas INTEGER DEFAULT 0,
    personas_evacuadas INTEGER DEFAULT 0,
    descripcion TEXT,
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    reportado_por VARCHAR(150),
    verificado BOOLEAN DEFAULT false,
    creado_en TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

-- Solicitudes de ayuda
CREATE TABLE IF NOT EXISTS solicitudes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('alimentos', 'medicamentos', 'rescate', 'refugio', 'agua', 'ropa', 'herramientas', 'otro')),
    prioridad VARCHAR(20) DEFAULT 'media' CHECK (prioridad IN ('critica', 'alta', 'media', 'baja')),
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_proceso', 'atendida', 'cancelada')),
    nombre_solicitante VARCHAR(150) NOT NULL,
    telefono VARCHAR(20),
    direccion TEXT NOT NULL,
    zona_id INTEGER REFERENCES zonas(id),
    descripcion TEXT NOT NULL,
    cantidad_personas INTEGER DEFAULT 1,
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    notas_admin TEXT,
    asignado_a UUID REFERENCES usuarios(id),
    creado_en TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

-- Voluntarios
CREATE TABLE IF NOT EXISTS voluntarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(150) NOT NULL,
    cedula VARCHAR(20) UNIQUE,
    telefono VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    zona_id INTEGER REFERENCES zonas(id),
    habilidades TEXT[],
    disponibilidad VARCHAR(30) DEFAULT 'tiempo_completo' CHECK (disponibilidad IN ('tiempo_completo', 'medio_tiempo', 'fines_de_semana', 'puntual')),
    estado VARCHAR(20) DEFAULT 'disponible' CHECK (estado IN ('disponible', 'asignado', 'inactivo')),
    tiene_vehiculo BOOLEAN DEFAULT false,
    notas TEXT,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Centros de distribución
CREATE TABLE IF NOT EXISTS centros_distribucion (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    tipo VARCHAR(30) CHECK (tipo IN ('alimentos', 'medicamentos', 'refugio', 'general')),
    direccion TEXT NOT NULL,
    zona_id INTEGER REFERENCES zonas(id),
    responsable VARCHAR(150),
    telefono VARCHAR(20),
    horario VARCHAR(100),
    capacidad INTEGER,
    ocupacion_actual INTEGER DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Inventario de centros
CREATE TABLE IF NOT EXISTS inventario (
    id SERIAL PRIMARY KEY,
    centro_id INTEGER REFERENCES centros_distribucion(id) ON DELETE CASCADE,
    articulo VARCHAR(150) NOT NULL,
    categoria VARCHAR(50),
    cantidad INTEGER DEFAULT 0,
    unidad VARCHAR(30),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

-- Donaciones
CREATE TABLE IF NOT EXISTS donaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donante VARCHAR(150),
    tipo VARCHAR(20) CHECK (tipo IN ('monetaria', 'especies')),
    descripcion TEXT,
    monto DECIMAL(12,2),
    centro_destino INTEGER REFERENCES centros_distribucion(id),
    estado VARCHAR(20) DEFAULT 'recibida' CHECK (estado IN ('prometida', 'en_camino', 'recibida', 'distribuida')),
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Actualizaciones / Noticias
CREATE TABLE IF NOT EXISTS actualizaciones (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(250) NOT NULL,
    contenido TEXT NOT NULL,
    tipo VARCHAR(30) DEFAULT 'informacion' CHECK (tipo IN ('alerta', 'informacion', 'logro', 'urgente')),
    autor_id UUID REFERENCES usuarios(id),
    publicado BOOLEAN DEFAULT true,
    creado_en TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_solicitudes_estado ON solicitudes(estado);
CREATE INDEX IF NOT EXISTS idx_solicitudes_tipo ON solicitudes(tipo);
CREATE INDEX IF NOT EXISTS idx_solicitudes_prioridad ON solicitudes(prioridad);
CREATE INDEX IF NOT EXISTS idx_edificios_estado ON edificios(estado);
CREATE INDEX IF NOT EXISTS idx_voluntarios_estado ON voluntarios(estado);

-- Función actualizar timestamp
CREATE OR REPLACE FUNCTION actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_solicitudes_updated
    BEFORE UPDATE ON solicitudes
    FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_edificios_updated
    BEFORE UPDATE ON edificios
    FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

-- Datos iniciales: zonas
INSERT INTO zonas (nombre, estado, municipio, nivel_afectacion) VALUES
    ('Caracas Centro', 'Miranda', 'Libertador', 'alto'),
    ('La Guaira', 'La Guaira', 'Vargas', 'critico'),
    ('Petare', 'Miranda', 'Sucre', 'alto'),
    ('Los Teques', 'Miranda', 'Guaicaipuro', 'medio'),
    ('Guarenas', 'Miranda', 'Plaza', 'medio')
ON CONFLICT DO NOTHING;

-- Admin por defecto (password: Admin2024!)
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
    ('Administrador', 'admin@ayudaterremotovzla.com', '$2b$10$rOQ4vQl5zQl9zQl9zQl9zOCLRjpbKp9oF3VqCRBv3QJJ2lFHQ4Ue2', 'superadmin')
ON CONFLICT DO NOTHING;
