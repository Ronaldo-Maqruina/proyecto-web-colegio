// src/controllers/asignacion.controller.js
const pool = require('../config/db');

/**
 * @desc    Crear una nueva asignación
 * @route   POST /api/asignaciones
 * @access  Private (Admin)
 */
exports.createAsignacion = async (req, res) => {
  const { docente_id, curso_id, grado_id, seccion_id } = req.body;

  // Validación básica de campos requeridos
  if (!docente_id || !curso_id || !grado_id || !seccion_id) {
    return res.status(400).json({ msg: 'Todos los campos son requeridos' });
  }

  try {
    // Inserta la nueva asignación y retorna el registro creado
    const newAsignacion = await pool.query(
      'INSERT INTO asignaciones (docente_id, curso_id, grado_id, seccion_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [docente_id, curso_id, grado_id, seccion_id]
    );
    res.status(201).json({ msg: 'Asignación creada exitosamente', asignacion: newAsignacion.rows[0] });
  } catch (err) {
    console.error(err.message);
    if (err.code === '23505') { // Error de unicidad
      return res.status(400).json({ msg: 'Esta asignación ya existe' });
    }
    res.status(500).send('Error del Servidor');
  }
};

/**
 * @desc    Obtener todas las asignaciones
 * @route   GET /api/asignaciones
 * @access  Private (Admin)
 */
exports.getAllAsignaciones = async (req, res) => {
  try {
    // Consulta que une varias tablas para mostrar información completa
    const query = `
      SELECT 
        asig.id,
        u.nombre || ' ' || u.apellido AS nombre_docente,
        c.nombre_curso,
        g.nombre_grado,
        s.nombre_seccion
      FROM asignaciones asig
      JOIN docentes d ON asig.docente_id = d.id
      JOIN usuarios u ON d.usuario_id = u.id
      JOIN cursos c ON asig.curso_id = c.id
      JOIN grados g ON asig.grado_id = g.id
      JOIN secciones s ON asig.seccion_id = s.id
      ORDER BY nombre_docente, nombre_curso;
    `;
    const asignaciones = await pool.query(query);
    res.json(asignaciones.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

/**
 * @desc    Actualizar una asignación por ID
 * @route   PUT /api/asignaciones/:id
 * @access  Private (Admin)
 */
exports.updateAsignacion = async (req, res) => {
  const { id } = req.params;
  const { docente_id, curso_id, grado_id, seccion_id } = req.body;

  // Validación básica de campos requeridos
  if (!docente_id || !curso_id || !grado_id || !seccion_id) {
    return res.status(400).json({ msg: 'Todos los campos son requeridos' });
  }

  try {
    // Actualiza la asignación y retorna el registro actualizado
    const updatedAsignacion = await pool.query(
      `UPDATE asignaciones 
       SET docente_id = $1, curso_id = $2, grado_id = $3, seccion_id = $4 
       WHERE id = $5 RETURNING *`,
      [docente_id, curso_id, grado_id, seccion_id, id]
    );
    if (updatedAsignacion.rows.length === 0) {
      return res.status(404).json({ msg: 'Asignación no encontrada' });
    }
    res.json({ msg: 'Asignación actualizada exitosamente', asignacion: updatedAsignacion.rows[0] });
  } catch (err) {
    console.error(err.message);
    if (err.code === '23505') {
      return res.status(400).json({ msg: 'Esta asignación ya existe' });
    }
    res.status(500).send('Error del Servidor');
  }
};

/**
 * @desc    Borrar una asignación por ID
 * @route   DELETE /api/asignaciones/:id
 * @access  Private (Admin)
 */
exports.deleteAsignacion = async (req, res) => {
  const { id } = req.params;
  try {
    // Elimina la asignación y verifica si existía
    const deleteOp = await pool.query('DELETE FROM asignaciones WHERE id = $1', [id]);
    if (deleteOp.rowCount === 0) {
      return res.status(404).json({ msg: 'Asignación no encontrada' });
    }
    res.json({ msg: 'Asignación eliminada exitosamente' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};