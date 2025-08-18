// src/controllers/docente.controller.js
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// ---------------------------------
// CREATE DOCENTE (con transacción)
// ---------------------------------
exports.createDocente = async (req, res) => {
  const { nombre, apellido, email, password, especialidad } = req.body;
  const rol_id = 2; // Rol para Docente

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

    // Paso 2: Crear el docente
    const docenteQuery = `INSERT INTO docentes (usuario_id, especialidad) 
                          VALUES ($1, $2) RETURNING *`;
    await client.query(docenteQuery, [userId, especialidad]);
    
    await client.query('COMMIT');
    res.status(201).json({ msg: 'Docente registrado exitosamente' });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    if (err.code === '23505') {
      return res.status(400).json({ msg: 'El correo electrónico ya está en uso' });
    }
    res.status(500).send('Error del Servidor');
  } finally {
    client.release();
  }
};

// ---------------------------------
// GET ALL DOCENTES (con JOIN)
// ---------------------------------
exports.getAllDocentes = async (req, res) => {
  try {
    const query = `SELECT u.id, u.nombre, u.apellido, u.email, d.especialidad, d.id as docente_id
                   FROM usuarios u
                   JOIN docentes d ON u.id = d.usuario_id
                   WHERE u.rol_id = 2
                   ORDER BY u.apellido, u.nombre`;
    const docentes = await pool.query(query);
    res.json(docentes.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

// ---------------------------------
// UPDATE DOCENTE
// ---------------------------------
exports.updateDocente = async (req, res) => {
  const { id } = req.params; // Este es el ID de usuario
  const { nombre, apellido, email, especialidad } = req.body;

  try {
    // Actualizamos la tabla de usuarios
    const userQuery = `UPDATE usuarios SET nombre = $1, apellido = $2, email = $3
                       WHERE id = $4 AND rol_id = 2 RETURNING *`;
    const userResult = await pool.query(userQuery, [nombre, apellido, email, id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ msg: 'Docente no encontrado' });
    }

    // Actualizamos la tabla de docentes
    if (especialidad !== undefined) {
      const docenteQuery = `UPDATE docentes SET especialidad = $1 WHERE usuario_id = $2`;
      await pool.query(docenteQuery, [especialidad, id]);
    }

    res.json({ msg: 'Docente actualizado exitosamente' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

// ---------------------------------
// DELETE DOCENTE (con transacción)
// ---------------------------------
exports.deleteDocente = async (req, res) => {
  const { id } = req.params; // ID de usuario
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Borramos primero de 'docentes'
    const docenteDelete = await client.query('DELETE FROM docentes WHERE usuario_id = $1', [id]);
    
    // Si no se borró nada en 'docentes', significa que el usuario no era un docente
    if (docenteDelete.rowCount === 0) {
      throw new Error('Docente no encontrado');
    }

    // Luego borramos de 'usuarios'. Gracias a 'ON DELETE CASCADE' en la BD,
    // al borrar el usuario, se borrarán sus registros relacionados.
    // Pero para ser explícitos y seguros, lo hacemos en transacción.
    await client.query('DELETE FROM usuarios WHERE id = $1', [id]);
    
    await client.query('COMMIT');
    res.json({ msg: 'Docente eliminado exitosamente' });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err.message);
    if(err.message === 'Docente no encontrado'){
      return res.status(404).json({ msg: err.message });
    }
    res.status(500).send('Error del Servidor');
  } finally {
    client.release();
  }
};

// @desc    Obtener las asignaciones del docente actualmente logueado
// @route   GET /api/docentes/mis-asignaciones
// @access  Private (Docente)
exports.getMisAsignaciones = async (req, res) => {
  // El ID del usuario logueado nos lo da el middleware de autenticación
  const usuario_id = req.user.id; 

  try {
    // Esta consulta une las tablas para darnos toda la información que el frontend necesita
    // en un solo viaje a la base de datos.
    const query = `
      SELECT 
        asig.id,
        asig.curso_id,
        c.nombre_curso,
        asig.grado_id,
        g.nombre_grado,
        asig.seccion_id,
        s.nombre_seccion
      FROM asignaciones asig
      JOIN docentes d ON asig.docente_id = d.id
      JOIN cursos c ON asig.curso_id = c.id
      JOIN grados g ON asig.grado_id = g.id
      JOIN secciones s ON asig.seccion_id = s.id
      WHERE d.usuario_id = $1
      ORDER BY c.nombre_curso, g.nombre_grado;
    `;
    
    const asignaciones = await pool.query(query, [usuario_id]);
    
    res.json(asignaciones.rows);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};