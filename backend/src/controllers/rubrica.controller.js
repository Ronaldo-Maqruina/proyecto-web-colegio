// src/controllers/rubrica.controller.js
const pool = require('../config/db');

// @desc    Obtener rúbricas de una clase y bimestre
// @route   GET /api/rubricas?asignacion_id=X&bimestre=Y
exports.getRubricasByClase = async (req, res) => {
  const { asignacion_id, bimestre } = req.query;
  try {
    const rubricas = await pool.query(
      'SELECT * FROM rubricas WHERE asignacion_id = $1 AND bimestre = $2 ORDER BY id ASC',
      [asignacion_id, bimestre]
    );
    res.json(rubricas.rows);
  } catch (err) { res.status(500).send('Error del Servidor'); }
};

// @desc    Crear una nueva rúbrica
// @route   POST /api/rubricas
exports.createRubrica = async (req, res) => {
  const { nombre, peso, asignacion_id, bimestre } = req.body;
  try {
    const newRubrica = await pool.query(
      'INSERT INTO rubricas (nombre, peso, asignacion_id, bimestre) VALUES ($1, $2, $3, $4) RETURNING *',
      [nombre, peso, asignacion_id, bimestre]
    );
    res.status(201).json(newRubrica.rows[0]);
  } catch (err) { res.status(500).send('Error del Servidor'); }
};

// @desc    Actualizar una rúbrica
// @route   PUT /api/rubricas/:id
exports.updateRubrica = async (req, res) => {
  const { id } = req.params;
  const { nombre, peso } = req.body;
  try {
    const result = await pool.query(
      'UPDATE rubricas SET nombre = $1, peso = $2 WHERE id = $3 RETURNING *',
      [nombre, peso, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ msg: 'Rúbrica no encontrada' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).send('Error del Servidor'); }
};

// @desc    Eliminar una rúbrica
// @route   DELETE /api/rubricas/:id
exports.deleteRubrica = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM rubricas WHERE id = $1', [id]);
    res.json({ msg: 'Rúbrica eliminada' });
  } catch (err) { res.status(500).send('Error del Servidor'); }
};