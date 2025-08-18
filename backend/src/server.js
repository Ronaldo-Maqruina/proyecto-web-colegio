// src/server.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

// Importar nuestras rutas 
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const cursoRoutes = require('./routes/curso.routes');
const gradoRoutes = require('./routes/grado.routes');     
const seccionRoutes = require('./routes/seccion.routes');
const docenteRoutes = require('./routes/docente.routes');
const alumnoRoutes = require('./routes/alumno.routes');
const asignacionRoutes = require('./routes/asignacion.routes');
const rubricaRoutes = require('./routes/rubrica.routes');
const calificacionRoutes = require('./routes/calificacion.routes');
const promedioRoutes = require('./routes/promedio.routes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta de prueba (la podemos dejar o quitar)
app.get('/', (req, res) => {
  res.send('¡API del Colegio Nacional funcionando!');
});

// Usar las rutas definidas
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cursos', cursoRoutes);
app.use('/api/grados', gradoRoutes);       
app.use('/api/secciones', seccionRoutes);
app.use('/api/docentes', docenteRoutes);
app.use('/api/alumnos', alumnoRoutes);
app.use('/api/asignaciones', asignacionRoutes);
app.use('/api/rubricas', rubricaRoutes);
app.use('/api/calificaciones', calificacionRoutes);
app.use('/api/promedios', promedioRoutes);
app.use('/api/reportes', require('./routes/reporte.routes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});