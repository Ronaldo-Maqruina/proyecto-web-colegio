// backend/src/controllers/calificacion.controller.js
const pool = require('../config/db');

exports.getCalificacionesByClase = async (req, res) => {
  const { asignacion_id, bimestre } = req.query;
  try {
    const query = `
      SELECT cal.* FROM calificaciones cal
      JOIN rubricas r ON cal.rubrica_id = r.id
      WHERE r.asignacion_id = $1 AND r.bimestre = $2
    `;
    const calificaciones = await pool.query(query, [asignacion_id, bimestre]);
    res.json(calificaciones.rows);
  } catch (err) {
    console.error("ERROR en getCalificacionesByClase:", err);
    res.status(500).send('Error del Servidor');
  }
};

exports.upsertCalificacion = async (req, res) => {
  const { alumno_id, rubrica_id, nota } = req.body;
  
  try {
    // VALIDACIÓN DE TIPOS
    if (isNaN(parseInt(alumno_id)) || isNaN(parseInt(rubrica_id)) || isNaN(parseFloat(nota))) {
      console.error("Error de tipo de dato:", { alumno_id, rubrica_id, nota });
      return res.status(400).json({ msg: "Tipo de dato inválido." });
    }

    const query = `
      INSERT INTO calificaciones (alumno_id, rubrica_id, nota)
      VALUES ($1, $2, $3)
      ON CONFLICT (alumno_id, rubrica_id)
      DO UPDATE SET nota = EXCLUDED.nota
      RETURNING *;
    `;
    const result = await pool.query(query, [alumno_id, rubrica_id, nota]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(">>> ERROR SQL EN UPSERT CALIFICACION:", err);
    res.status(500).send('Error del Servidor');
  }
};