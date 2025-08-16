-- Limpiamos cualquier estructura previa para asegurar un estado limpio (opcional, útil para pruebas)
DROP TABLE IF EXISTS notas, asignaciones, comunicados, eventos_calendario, alumnos, docentes, cursos, secciones, grados, usuarios, roles CASCADE;

-- 1. Tabla de Roles
-- Define los tipos de usuarios en el sistema.
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL
);

-- 2. Tabla de Usuarios
-- Almacena la información de login para todas las personas.
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol_id INTEGER NOT NULL REFERENCES roles(id),
    fecha_creacion TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tablas de Organización Académica
CREATE TABLE grados (
    id SERIAL PRIMARY KEY,
    nombre_grado VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE secciones (
    id SERIAL PRIMARY KEY,
    nombre_seccion VARCHAR(10) UNIQUE NOT NULL
);

CREATE TABLE cursos (
    id SERIAL PRIMARY KEY,
    nombre_curso VARCHAR(100) UNIQUE NOT NULL
);

-- 4. Tablas de Perfiles Específicos (Alumnos y Docentes)
CREATE TABLE alumnos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    grado_id INTEGER NOT NULL REFERENCES grados(id),
    seccion_id INTEGER NOT NULL REFERENCES secciones(id),
    codigo_estudiante VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE docentes (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    especialidad VARCHAR(100)
);

-- 5. Tabla Pivote de Asignaciones
-- Conecta a docentes con los cursos que enseñan en cada grado y sección.
CREATE TABLE asignaciones (
    id SERIAL PRIMARY KEY,
    docente_id INTEGER NOT NULL REFERENCES docentes(id),
    curso_id INTEGER NOT NULL REFERENCES cursos(id),
    grado_id INTEGER NOT NULL REFERENCES grados(id),
    seccion_id INTEGER NOT NULL REFERENCES secciones(id),
    UNIQUE (docente_id, curso_id, grado_id, seccion_id) -- Evita duplicados
);

-- 6. Tabla de Notas
-- El corazón del sistema académico.
CREATE TABLE notas (
    id SERIAL PRIMARY KEY,
    alumno_id INTEGER NOT NULL REFERENCES alumnos(id),
    curso_id INTEGER NOT NULL REFERENCES cursos(id),
    bimestre INTEGER NOT NULL CHECK (bimestre >= 1 AND bimestre <= 4),
    nota NUMERIC(4, 2) NOT NULL CHECK (nota >= 0 AND nota <= 20),
    observacion TEXT,
    fecha_registro TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (alumno_id, curso_id, bimestre) -- Un alumno solo puede tener una nota por curso y bimestre
);

-- 7. Tabla de Comunicados
-- Para anuncios de la dirección.
CREATE TABLE comunicados (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    contenido TEXT NOT NULL,
    autor_id INTEGER NOT NULL REFERENCES usuarios(id),
    fecha_publicacion TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Tabla del Calendario Escolar
CREATE TABLE eventos_calendario (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    tipo_evento VARCHAR(50) NOT NULL CHECK (tipo_evento IN ('Feriado', 'Reunión', 'Evaluación', 'Actividad'))
);

-- Insertamos los roles básicos para que el sistema funcione
INSERT INTO roles (nombre_rol) VALUES ('Administrador'), ('Docente'), ('Alumno/Padre');

-- Mensaje de finalización
\echo '>>> Estructura de la base de datos creada exitosamente <<<'