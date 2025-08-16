// src/controllers/grado.controller.js
const pool = require('../config/db');

/**
 * Crea un nuevo grado en la base de datos.
 * Espera un campo 'nombre_grado' en el cuerpo de la petición.
 */
exports.createGrado = async (req, res) => {
  const { nombre_grado } = req.body;
  if (!nombre_grado)
    return res.status(400).json({ msg: 'El nombre del grado es requerido' });
  try {
    // Inserta el nuevo grado y retorna el registro creado
    const nuevoGrado = await pool.query(
      'INSERT INTO grados (nombre_grado) VALUES ($1) RETURNING *',
      [nombre_grado]
    );
    res.status(201).json({ msg: 'Grado creado exitosamente', grado: nuevoGrado.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Obtiene todos los grados de la base de datos.
 */
exports.getAllGrados = async (req, res) => {
  try {
    // Consulta todos los grados
    const grados = await pool.query('SELECT * FROM grados');
    res.json(grados.rows);
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Actualiza un grado existente por su ID.
 * Espera el campo 'nombre_grado' en el cuerpo de la petición.
 */
exports.updateGrado = async (req, res) => {
  const { id } = req.params;
  const { nombre_grado } = req.body;
  if (!nombre_grado)
    return res.status(400).json({ msg: 'El nombre del grado es requerido' });
  try {
    // Actualiza el grado y retorna el registro actualizado
    const updatedGrado = await pool.query(
      'UPDATE grados SET nombre_grado = $1 WHERE id = $2 RETURNING *',
      [nombre_grado, id]
    );
    if (updatedGrado.rows.length === 0)
      return res.status(404).json({ msg: 'Grado no encontrado' });
    res.json({ msg: 'Grado actualizado exitosamente', grado: updatedGrado.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Elimina un grado por su ID.
 */
exports.deleteGrado = async (req, res) => {
  const { id } = req.params;
  try {
    // Elimina el grado y verifica si existía
    const deleteOp = await pool.query('DELETE FROM grados WHERE id = $1', [id]);
    if (deleteOp.rowCount === 0)
      return res.status(404).json({ msg: 'Grado no encontrado' });
    res.json({ msg: 'Grado eliminado exitosamente' });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};