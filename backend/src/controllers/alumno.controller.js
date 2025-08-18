// backend/src/controllers/alumno.controller.js
const pool = require('../config/db');
const bcrypt = require('bcryptjs'); // Asegúrate de que esté importado si usas createAlumno

// --- CRUD PARA ADMINS (Tu código existente) ---
exports.createAlumno = async (req, res) => { /* ... Tu código funcional para crear ... */ };
exports.updateAlumno = async (req, res) => { /* ... Tu código funcional para actualizar ... */ };
exports.deleteAlumno = async (req, res) => { /* ... Tu código funcional para eliminar ... */ };
exports.getAllAlumnos = async (req, res) => { /* ... Tu código funcional para listar ... */ };

// --- NUEVA FUNCIÓN PARA LA LISTA DE CURSOS DEL ALUMNO ---
exports.getMisCursos = async (req, res) => {
    const usuario_id = req.user.id;
    try {
        const query = `
            SELECT a.id as asignacion_id, c.nombre_curso, u.nombre || ' ' || u.apellido AS nombre_docente
            FROM asignaciones a
            JOIN cursos c ON a.curso_id = c.id
            JOIN docentes d ON a.docente_id = d.id
            JOIN usuarios u ON d.usuario_id = u.id
            JOIN alumnos al ON al.grado_id = a.grado_id AND al.seccion_id = a.seccion_id
            WHERE al.usuario_id = $1
            ORDER BY c.nombre_curso;
        `;
        const result = await pool.query(query, [usuario_id]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error en getMisCursos:", err);
        res.status(500).send('Error del Servidor');
    }
};

// --- FUNCIÓN REFACTORIZADA PARA EL BOLETÍN DETALLADO ---
exports.getMiBoletinPorCurso = async (req, res) => {
  const usuario_id = req.user.id;
  const { asignacion_id } = req.params;

  try {
    // 1. Encontrar el alumno_id
    const alumnoInfo = await pool.query('SELECT id FROM alumnos WHERE usuario_id = $1', [usuario_id]);
    if (alumnoInfo.rows.length === 0) {
      return res.status(404).json({ msg: 'Perfil de alumno no encontrado.' });
    }
    const alumno_id = alumnoInfo.rows[0].id;

    // 2. Obtener información del curso/docente
    const infoQuery = `
        SELECT c.nombre_curso, u.nombre || ' ' || u.apellido AS nombre_docente
        FROM asignaciones a
        JOIN cursos c ON a.curso_id = c.id
        JOIN docentes d ON a.docente_id = d.id
        JOIN usuarios u ON d.usuario_id = u.id
        WHERE a.id = $1
    `;
    const infoResult = await pool.query(infoQuery, [asignacion_id]);
    if (infoResult.rows.length === 0) {
        return res.status(404).json({ msg: 'Información del curso no encontrada.' });
    }
    
    // 3. Obtener los promedios y observaciones para ese curso
    const notasQuery = `
      SELECT bimestre, promedio_ponderado, observacion
      FROM promedios
      WHERE alumno_id = $1 AND asignacion_id = $2
      ORDER BY bimestre;
    `;
    const notasResult = await pool.query(notasQuery, [alumno_id, asignacion_id]);
    
    // 4. Combinar y enviar la respuesta
    const responseData = {
        nombre_curso: infoResult.rows[0].nombre_curso,
        nombre_docente: infoResult.rows[0].nombre_docente,
        notas: notasResult.rows
    };

    res.json(responseData);
  } catch (err) {
    console.error("Error en getMiBoletinPorCurso:", err);
    res.status(500).send('Error del Servidor');
  }
};

