// src/controllers/notas.controller.js
const pool = require('../config/db');

// @desc    Obtener la lista de alumnos de una clase asignada al docente logueado
// @route   GET /api/notas/clase?grado_id=1&seccion_id=1&curso_id=1
// @access  Private (Docente)
exports.getAlumnosPorClase = async (req, res) => {
  const docente_usuario_id = req.user.id; // Obtenido del token JWT
  const { grado_id, seccion_id, curso_id } = req.query; // De la URL ?grado_id=...

  try {
    // 1. Verificar que el docente logueado realmente tiene asignada esta clase
    const asignacionQuery = `
      SELECT asig.id FROM asignaciones asig
      JOIN docentes d ON asig.docente_id = d.id
      WHERE d.usuario_id = $1 AND asig.grado_id = $2 AND asig.seccion_id = $3 AND asig.curso_id = $4
    `;
    const asignacionResult = await pool.query(asignacionQuery, [docente_usuario_id, grado_id, seccion_id, curso_id]);

    if (asignacionResult.rows.length === 0) {
      return res.status(403).json({ msg: 'Acceso denegado. No tiene asignada esta clase.' });
    }

    // 2. Si tiene permiso, obtener los alumnos de ese grado y sección
    const alumnosQuery = `
      SELECT u.id as usuario_id, a.id as alumno_id, u.nombre, u.apellido, a.codigo_estudiante
      FROM alumnos a
      JOIN usuarios u ON a.usuario_id = u.id
      WHERE a.grado_id = $1 AND a.seccion_id = $2
      ORDER BY u.apellido, u.nombre;
    `;
    const alumnosResult = await pool.query(alumnosQuery, [grado_id, seccion_id]);

    res.json(alumnosResult.rows);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

// @desc    Ingresar o actualizar una nota para un alumno
// @route   POST /api/notas
// @access  Private (Docente)
exports.upsertNota = async (req, res) => {
  const docente_usuario_id = req.user.id;
  const { alumno_id, curso_id, bimestre, nota, observacion } = req.body;

  try {
    // 1. Verificación de seguridad: El docente debe tener asignado el curso
    // para poder poner notas de ese curso.
    const asignacionQuery = `
      SELECT asig.id FROM asignaciones asig
      JOIN docentes d ON asig.docente_id = d.id
      WHERE d.usuario_id = $1 AND asig.curso_id = $2
    `;
    const asignacionResult = await pool.query(asignacionQuery, [docente_usuario_id, curso_id]);

    if (asignacionResult.rows.length === 0) {
      return res.status(403).json({ msg: 'Acceso denegado. No puede calificar un curso que no tiene asignado.' });
    }

    // 2. Usamos "UPSERT" (UPDATE o INSERT) para la nota.
    // Si ya existe una nota para ese alumno, curso y bimestre, la actualiza.
    // Si no existe, la crea. Esto es muy eficiente.
    const upsertQuery = `
      INSERT INTO notas (alumno_id, curso_id, bimestre, nota, observacion)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (alumno_id, curso_id, bimestre)
      DO UPDATE SET nota = EXCLUDED.nota, observacion = EXCLUDED.observacion
      RETURNING *;
    `;
    const notaResult = await pool.query(upsertQuery, [alumno_id, curso_id, bimestre, nota, observacion]);

    res.status(201).json({ msg: 'Nota registrada/actualizada exitosamente', nota: notaResult.rows[0] });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};