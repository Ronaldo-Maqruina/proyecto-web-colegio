// src/controllers/promedio.controller.js
const pool = require('../config/db');

// @desc    Obtener promedios y observaciones de una clase
// @route   GET /api/promedios?asignacion_id=X&bimestre=Y
exports.getPromediosByClase = async (req, res) => {
    const { asignacion_id, bimestre } = req.query;
    try {
        const result = await pool.query(
            'SELECT * FROM promedios WHERE asignacion_id = $1 AND bimestre = $2',
            [asignacion_id, bimestre]
        );
        res.json(result.rows);
    } catch (err) { res.status(500).send('Error del Servidor'); }
};

// @desc    Guardar (Upsert) una observación bimestral
// @route   POST /api/promedios
exports.upsertPromedioObservacion = async (req, res) => {
    const { alumno_id, asignacion_id, bimestre, observacion, promedio_ponderado } = req.body;
    try {
        const query = `
            INSERT INTO promedios (alumno_id, asignacion_id, bimestre, observacion, promedio_ponderado)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (alumno_id, asignacion_id, bimestre)
            DO UPDATE SET observacion = EXCLUDED.observacion, promedio_ponderado = EXCLUDED.promedio_ponderado
            RETURNING *;
        `;
        const result = await pool.query(query, [alumno_id, asignacion_id, bimestre, observacion, promedio_ponderado]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("ERROR EN UPSERT PROMEDIO:", err);
        res.status(500).send('Error del Servidor');
    }
};