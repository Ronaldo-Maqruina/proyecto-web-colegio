// src/controllers/alumno.controller.js
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// ---------------------------------
// CREATE ALUMNO (con transacción)
// ---------------------------------
exports.createAlumno = async (req, res) => {
  // Datos para las tablas 'usuarios' y 'alumnos'
  const { nombre, apellido, email, password, codigo_estudiante, grado_id, seccion_id } = req.body;
  const rol_id = 3; // Rol para Alumno/Padre

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Paso 1: Crear el usuario
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const userQuery = `INSERT INTO usuarios (nombre, apellido, email, password_hash, rol_id) 
                       VALUES ($1, $2, $3, $4, $5) RETURNING id`;
    const userResult = await client.query(userQuery, [nombre, apellido, email, password_hash, rol_id]);
    const userId = userResult.rows[0].id;

    // Paso 2: Crear el alumno, vinculándolo al usuario
    const alumnoQuery = `INSERT INTO alumnos (usuario_id, codigo_estudiante, grado_id, seccion_id) 
                         VALUES ($1, $2, $3, $4) RETURNING *`;
    await client.query(alumnoQuery, [userId, codigo_estudiante, grado_id, seccion_id]);
    
    await client.query('COMMIT');
    res.status(201).json({ msg: 'Alumno matriculado exitosamente' });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    if (err.code === '23505') { // Error de unicidad (email o código de estudiante duplicado)
      return res.status(400).json({ msg: 'El correo electrónico o código de estudiante ya está en uso' });
    }
    res.status(500).send('Error del Servidor');
  } finally {
    client.release();
  }
};

// ---------------------------------
// GET ALL ALUMNOS (con JOINs)
// ---------------------------------
exports.getAllAlumnos = async (req, res) => {
  try {
    // Unimos usuarios, alumnos, grados y secciones para tener toda la info
    const query = `SELECT u.id, u.nombre, u.apellido, u.email, a.codigo_estudiante, 
                          g.nombre_grado, s.nombre_seccion
                   FROM usuarios u
                   JOIN alumnos a ON u.id = a.usuario_id
                   JOIN grados g ON a.grado_id = g.id
                   JOIN secciones s ON a.seccion_id = s.id
                   WHERE u.rol_id = 3
                   ORDER BY g.nombre_grado, s.nombre_seccion, u.apellido`;
    const alumnos = await pool.query(query);
    res.json(alumnos.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

// ---------------------------------
// UPDATE ALUMNO
// ---------------------------------
exports.updateAlumno = async (req, res) => {
  const { id } = req.params; // ID de usuario
  const { nombre, apellido, email, codigo_estudiante, grado_id, seccion_id } = req.body;

  try {
    const userQuery = `UPDATE usuarios SET nombre = $1, apellido = $2, email = $3
                       WHERE id = $4 AND rol_id = 3 RETURNING *`;
    const userResult = await pool.query(userQuery, [nombre, apellido, email, id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ msg: 'Alumno no encontrado' });
    }

    const alumnoQuery = `UPDATE alumnos SET codigo_estudiante = $1, grado_id = $2, seccion_id = $3 
                         WHERE usuario_id = $4`;
    await pool.query(alumnoQuery, [codigo_estudiante, grado_id, seccion_id, id]);

    res.json({ msg: 'Alumno actualizado exitosamente' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

// ---------------------------------
// DELETE ALUMNO (con transacción)
// ---------------------------------
exports.deleteAlumno = async (req, res) => {
  const { id } = req.params; // ID de usuario
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const alumnoDelete = await client.query('DELETE FROM alumnos WHERE usuario_id = $1', [id]);
    if (alumnoDelete.rowCount === 0) {
      throw new Error('Alumno no encontrado');
    }
    await client.query('DELETE FROM usuarios WHERE id = $1', [id]);
    await client.query('COMMIT');
    res.json({ msg: 'Alumno eliminado exitosamente' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    if (err.message === 'Alumno no encontrado') {
      return res.status(404).json({ msg: err.message });
    }
    res.status(500).send('Error del Servidor');
  } finally {
    client.release();
  }
};