// src/controllers/seccion.controller.js
const pool = require('../config/db');

/**
 * Crea una nueva sección en la base de datos.
 * Espera un campo 'nombre_seccion' en el cuerpo de la petición.
 */
exports.createSeccion = async (req, res) => {
  const { nombre_seccion } = req.body;
  if (!nombre_seccion) 
    return res.status(400).json({ msg: 'El nombre de la sección es requerido' });
  try {
    // Inserta la nueva sección y retorna el registro creado
    const nuevaSeccion = await pool.query(
      'INSERT INTO secciones (nombre_seccion) VALUES ($1) RETURNING *',
      [nombre_seccion]
    );
    res.status(201).json({ msg: 'Sección creada exitosamente', seccion: nuevaSeccion.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Obtiene todas las secciones de la base de datos.
 */
exports.getAllSecciones = async (req, res) => {
  try {
    // Consulta todas las secciones
    const secciones = await pool.query('SELECT * FROM secciones');
    res.json(secciones.rows);
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Actualiza una sección existente por su ID.
 * Espera el campo 'nombre_seccion' en el cuerpo de la petición.
 */
exports.updateSeccion = async (req, res) => {
  const { id } = req.params;
  const { nombre_seccion } = req.body;
  if (!nombre_seccion) 
    return res.status(400).json({ msg: 'El nombre de la sección es requerido' });
  try {
    // Actualiza la sección y retorna el registro actualizado
    const updatedSeccion = await pool.query(
      'UPDATE secciones SET nombre_seccion = $1 WHERE id = $2 RETURNING *',
      [nombre_seccion, id]
    );
    if (updatedSeccion.rows.length === 0) 
      return res.status(404).json({ msg: 'Sección no encontrada' });
    res.json({ msg: 'Sección actualizada exitosamente', seccion: updatedSeccion.rows[0] });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};

/**
 * Elimina una sección por su ID.
 */
exports.deleteSeccion = async (req, res) => {
  const { id } = req.params;
  try {
    // Elimina la sección y verifica si existía
    const deleteOp = await pool.query('DELETE FROM secciones WHERE id = $1', [id]);
    if (deleteOp.rowCount === 0) 
      return res.status(404).json({ msg: 'Sección no encontrada' });
    res.json({ msg: 'Sección eliminada exitosamente' });
  } catch (err) {
    res.status(500).send('Error del Servidor');
  }
};