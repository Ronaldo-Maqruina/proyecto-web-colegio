// src/controllers/curso.controller.js
const pool = require('../config/db');

/**
 * Crea un nuevo curso en la base de datos.
 * Espera un campo 'nombre_curso' en el cuerpo de la petición.
 */
exports.createCurso = async (req, res) => {
  const { nombre_curso } = req.body;
  if (!nombre_curso)
    return res.status(400).json({ msg: 'El nombre del curso es requerido' });
  try {
    // Inserta el nuevo curso y retorna el registro creado
    const nuevoCurso = await pool.query(
      'INSERT INTO cursos (nombre_curso) VALUES ($1) RETURNING *',
      [nombre_curso]
    );
    res.status(201).json({ msg: 'Curso creado exitosamente', curso: nuevoCurso.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Obtiene todos los cursos de la base de datos.
 */
exports.getAllCursos = async (req, res) => {
  try {
    // Consulta todos los cursos
    const cursos = await pool.query('SELECT * FROM cursos');
    res.json(cursos.rows);
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Actualiza un curso existente por su ID.
 * Espera el campo 'nombre_curso' en el cuerpo de la petición.
 */
exports.updateCurso = async (req, res) => {
  const { id } = req.params;
  const { nombre_curso } = req.body;
  if (!nombre_curso)
    return res.status(400).json({ msg: 'El nombre del curso es requerido' });
  try {
    // Actualiza el curso y retorna el registro actualizado
    const updatedCurso = await pool.query(
      'UPDATE cursos SET nombre_curso = $1 WHERE id = $2 RETURNING *',
      [nombre_curso, id]
    );
    if (updatedCurso.rows.length === 0)
      return res.status(404).json({ msg: 'Curso no encontrado' });
    res.json({ msg: 'Curso actualizado exitosamente', curso: updatedCurso.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Elimina un curso por su ID.
 */
exports.deleteCurso = async (req, res) => {
  const { id } = req.params;
  try {
    // Elimina el curso y verifica si existía
    const deleteOp = await pool.query('DELETE FROM cursos WHERE id = $1', [id]);
    if (deleteOp.rowCount === 0)
      return res.status(404).json({ msg: 'Curso no encontrado' });
    res.json({ msg: 'Curso eliminado exitosamente' });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};