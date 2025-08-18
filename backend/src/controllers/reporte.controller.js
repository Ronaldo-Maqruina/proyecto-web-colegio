// src/controllers/reporte.controller.js
const PDFDocument = require('pdfkit');
const pool = require('../config/db');

exports.generarReporteCalificaciones = async (req, res) => {
  const { asignacion_id, bimestre } = req.query;

  try {
    // --- 1. RECOLECTAR TODOS LOS DATOS ---
    const headerQuery = `SELECT c.nombre_curso, g.nombre_grado, s.nombre_seccion, u.nombre || ' ' || u.apellido AS nombre_docente FROM asignaciones a JOIN cursos c ON a.curso_id = c.id JOIN grados g ON a.grado_id = g.id JOIN secciones s ON a.seccion_id = s.id JOIN docentes d ON a.docente_id = d.id JOIN usuarios u ON d.usuario_id = u.id WHERE a.id = $1`;
    const headerResult = await pool.query(headerQuery, [asignacion_id]);
    const headerInfo = headerResult.rows[0];

    const alumnosQuery = pool.query(`SELECT u.id, u.nombre, u.apellido, a.id as alumno_id FROM usuarios u JOIN alumnos a ON u.id = a.usuario_id JOIN asignaciones asig ON a.grado_id = asig.grado_id AND a.seccion_id = asig.seccion_id WHERE asig.id = $1 ORDER BY u.apellido, u.nombre`, [asignacion_id]);
    const rubricasQuery = pool.query('SELECT * FROM rubricas WHERE asignacion_id = $1 AND bimestre = $2 ORDER BY id', [asignacion_id, bimestre]);
    const califQuery = pool.query('SELECT cal.* FROM calificaciones cal JOIN rubricas r ON cal.rubrica_id = r.id WHERE r.asignacion_id = $1 AND r.bimestre = $2', [asignacion_id, bimestre]);
    const promediosQuery = pool.query('SELECT * FROM promedios WHERE asignacion_id = $1 AND bimestre = $2', [asignacion_id, bimestre]);

    const [alumnosRes, rubricasRes, califRes, promediosRes] = await Promise.all([alumnosQuery, rubricasQuery, califQuery, promediosQuery]);
    const alumnos = alumnosRes.rows;
    const rubricas = rubricasRes.rows;
    const calificaciones = califRes.rows;
    const promedios = promediosRes.rows;

    // --- 2. CONFIGURAR Y CREAR EL DOCUMENTO PDF ---
    const doc = new PDFDocument({ layout: 'landscape', margin: 30 });
    const filename = `Reporte_${headerInfo.nombre_curso.replace(/ /g, '_')}_Bim${bimestre}.pdf`;
    res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);

    // --- 3. DIBUJAR EL CONTENIDO DEL PDF ---

    // Encabezado del documento
    doc.fontSize(18).font('Helvetica-Bold').text('Registro Auxiliar de Calificaciones', { align: 'center' });
    doc.moveDown();
    doc.fontSize(11).font('Helvetica');
    doc.text(`Docente: ${headerInfo.nombre_docente}`, { align: 'left' });
    doc.text(`Curso: ${headerInfo.nombre_curso}`, { align: 'left' });
    doc.text(`Grado y Sección: ${headerInfo.nombre_grado} "${headerInfo.nombre_seccion}"`, { align: 'left' });
    doc.text(`Bimestre: ${bimestre}`, { align: 'left' });
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-PE')}`, { align: 'left' });
    doc.moveDown(2);

    // Dibujar la tabla
    const tableTop = doc.y;
    const colStarts = [40, 200];
    const colWidths = [160, 60];
    const headers = ['Alumno'];
    rubricas.forEach(r => headers.push(`${r.nombre.toUpperCase()}\n(${(r.peso * 100)}%)`));
    headers.push('PROMEDIO');
    headers.push('OBSERVACIÓN');
    
    // Dibujar cabeceras de la tabla con fondo
    doc.font('Helvetica-Bold').fontSize(7);
    const headerY = tableTop;
    const headerHeight = 30;
    doc.rect(colStarts[0], headerY, 730, headerHeight).fill('#374151').stroke();
    doc.fillColor('white');
    
    let currentX = colStarts[0] + 5;
    doc.text(headers[0], currentX, headerY + 10, { width: colWidths[0] - 10 });
    
    headers.slice(1, -2).forEach((header, i) => {
        currentX = colStarts[1] + (i * colWidths[1]);
        doc.text(header, currentX, headerY + 5, { width: colWidths[1], align: 'center' });
    });
    
    currentX += colWidths[1];
    doc.text(headers[headers.length - 2], currentX, headerY + 10, { width: colWidths[1], align: 'center' });
    currentX += colWidths[1];
    doc.text(headers[headers.length - 1], currentX, headerY + 10, { width: 110, align: 'center' });

    // --- SECCIÓN CORREGIDA: Dibujar filas de alumnos ---
    let currentY = headerY + headerHeight;
    const rowHeight = 25;
    doc.font('Helvetica').fontSize(8).fillColor('black');

    alumnos.forEach((alumno, alumnoIndex) => {
        const rowY = currentY + (alumnoIndex * rowHeight);
        
        // 1. Dibuja el fondo de la fila PRIMERO (si es una fila impar)
        if (alumnoIndex % 2 === 1) {
            doc.rect(colStarts[0], rowY, 730, rowHeight).fill('#F3F4F6').stroke();
            doc.fillColor('black'); // Restablece el color del texto
        }

        // 2. Calcula el promedio
        let promedioPonderado = 0;
        let sumaDePesos = 0;
        rubricas.forEach(r => {
            const notaRow = calificaciones.find(c => c.alumno_id === alumno.alumno_id && c.rubrica_id === r.id);
            if (notaRow) {
                const notaNum = parseFloat(notaRow.nota);
                const pesoNum = parseFloat(r.peso);
                promedioPonderado += notaNum * pesoNum;
                sumaDePesos += pesoNum;
            }
        });
        const promedioFinal = sumaDePesos > 0 ? (promedioPonderado / sumaDePesos).toFixed(2) : '-';

        // 3. Dibuja TODO el texto de la fila DESPUÉS de dibujar el fondo
        let x = colStarts[0] + 5;
        doc.text(`${alumno.apellido}, ${alumno.nombre}`, x, rowY + 8, { width: colWidths[0] - 10 });

        rubricas.forEach((r, i) => {
            x = colStarts[1] + (i * colWidths[1]);
            const nota = calificaciones.find(c => c.alumno_id === alumno.alumno_id && c.rubrica_id === r.id);
            doc.text(nota ? parseFloat(nota.nota).toFixed(2) : '-', x, rowY + 8, { width: colWidths[1], align: 'center' });
        });

        x += colWidths[1];
        doc.font('Helvetica-Bold');
        if (parseFloat(promedioFinal) < 10.5 && promedioFinal !== '-') {
            doc.fillColor('red');
        }
        doc.text(promedioFinal, x, rowY + 8, { width: colWidths[1], align: 'center' });
        doc.fillColor('black').font('Helvetica'); // Restablece el color y la fuente
        
        x += colWidths[1];
        const observacion = promedios.find(p => p.alumno_id === alumno.alumno_id);
        doc.fontSize(7).text(observacion ? observacion.observacion : '', x, rowY + 8, { width: 110, lineBreak: true });
    });

    // Finalizar el documento
    doc.end();

  } catch (err) {
    console.error("Error al generar PDF:", err);
    res.status(500).send('Error al generar el reporte');
  }
};

// --- VERSIÓN MEJORADA DE LA FUNCIÓN PARA EL BOLETÍN DEL ALUMNO ---
exports.generarBoletinAlumno = async (req, res) => {
    const { asignacion_id } = req.query;
    const usuario_id = req.user.id;

    try {
        // --- 1. RECOLECTAR DATOS (Sin cambios) ---
        const alumnoQuery = await pool.query('SELECT u.nombre, u.apellido, a.id as alumno_id FROM usuarios u JOIN alumnos a ON u.id = a.usuario_id WHERE u.id = $1', [usuario_id]);
        const alumnoInfo = alumnoQuery.rows[0];
        const alumno_id = alumnoInfo.alumno_id;

        const headerQuery = `SELECT c.nombre_curso, g.nombre_grado, s.nombre_seccion, u.nombre || ' ' || u.apellido AS nombre_docente FROM asignaciones a JOIN cursos c ON a.curso_id = c.id JOIN grados g ON a.grado_id = g.id JOIN secciones s ON a.seccion_id = s.id JOIN docentes d ON a.docente_id = d.id JOIN usuarios u ON d.usuario_id = u.id WHERE a.id = $1`;
        const headerResult = await pool.query(headerQuery, [asignacion_id]);
        const headerInfo = headerResult.rows[0];
        
        const notasQuery = `SELECT bimestre, promedio_ponderado, observacion FROM promedios WHERE alumno_id = $1 AND asignacion_id = $2 ORDER BY bimestre`;
        const notasResult = await pool.query(notasQuery, [alumno_id, asignacion_id]);
        const notas = notasResult.rows;

        // --- 2. CONFIGURAR Y CREAR EL DOCUMENTO PDF (Sin cambios) ---
        const doc = new PDFDocument({ margin: 50 });
        const filename = `Boletin_${headerInfo.nombre_curso.replace(/ /g, '_')}_${alumnoInfo.apellido}.pdf`;
        res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-type', 'application/pdf');
        doc.pipe(res);

        // --- 3. DIBUJAR EL CONTENIDO DEL PDF (VERSIÓN MEJORADA) ---
        
        // Encabezado principal
        doc.fontSize(22).font('Helvetica-Bold').text('Boletín de Calificaciones', { align: 'center' });
        doc.moveDown(1.5);

        // Bloque de información del alumno
        const infoBoxY = doc.y;
        doc.fontSize(10).font('Helvetica');
        doc.text(`Alumno:`, 50, infoBoxY, { continued: true }).font('Helvetica-Bold').text(` ${alumnoInfo.apellido}, ${alumnoInfo.nombre}`);
        doc.font('Helvetica').text(`Curso:`, 50, infoBoxY + 15, { continued: true }).font('Helvetica-Bold').text(` ${headerInfo.nombre_curso}`);
        doc.font('Helvetica').text(`Grado y Sección:`, 50, infoBoxY + 30, { continued: true }).font('Helvetica-Bold').text(` ${headerInfo.nombre_grado} "${headerInfo.nombre_seccion}"`);
        doc.font('Helvetica').text(`Docente:`, 50, infoBoxY + 45, { continued: true }).font('Helvetica-Bold').text(` ${headerInfo.nombre_docente}`);
        doc.moveDown(4);

        // Tabla de notas
        const tableTop = doc.y;
        const col1X = 50;
        const col2X = 200;
        const col3X = 300;

        // Cabeceras de la tabla con fondo
        doc.rect(col1X, tableTop - 5, 500, 25).fill('#374151').stroke();
        doc.fillColor('white').font('Helvetica-Bold').fontSize(11);
        doc.text('BIMESTRE', col1X + 10, tableTop);
        doc.text('PROMEDIO', col2X, tableTop, { width: 100, align: 'center' });
        doc.text('OBSERVACIÓN', col3X, tableTop, { width: 250, align: 'center' });
        
        let currentY = tableTop + 30;
        doc.font('Helvetica').fontSize(10).fillColor('black');
        
        const promediosBimestrales = [];
        const rowHeight = 45; // Más altura para las observaciones

        [1, 2, 3, 4].forEach((bimestre, index) => {
            const notaBimestre = notas.find(n => n.bimestre === bimestre);
            const promedio = notaBimestre ? parseFloat(notaBimestre.promedio_ponderado).toFixed(2) : '-';
            const observacion = notaBimestre ? notaBimestre.observacion : '';
            
            if (notaBimestre) {
                promediosBimestrales.push(parseFloat(promedio));
            }

            // Fondo alternado para filas
            if (index % 2 === 1) {
                doc.rect(col1X, currentY - 5, 500, rowHeight).fill('#F3F4F6').stroke();
                doc.fillColor('black');
            }

            doc.font('Helvetica-Bold').text(`Bimestre ${bimestre}`, col1X + 10, currentY);
            
            doc.font(promedio < 10.5 ? 'Helvetica-Bold' : 'Helvetica').fillColor(promedio < 10.5 ? 'red' : 'black');
            doc.text(promedio, col2X, currentY, { width: 100, align: 'center' });
            
            doc.fillColor('#333333').font('Helvetica-Oblique').fontSize(9);
            doc.text(observacion || '', col3X, currentY, { width: 250, align: 'left' });

            currentY += rowHeight;
        });

        // Línea final
        doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
        currentY += 15;

        // Cálculo y muestra del promedio final
        const promedioFinal = promediosBimestrales.length > 0
            ? (promediosBimestrales.reduce((a, b) => a + b, 0) / promediosBimestrales.length).toFixed(2)
            : 'N/A';

        doc.font('Helvetica-Bold').fontSize(14);
        doc.text('PROMEDIO FINAL ANUAL:', 50, currentY, { align: 'right', width: 350 });
        doc.fillColor(promedioFinal < 10.5 ? 'red' : 'green');
        doc.text(promedioFinal, 400, currentY, { width: 100, align: 'center' });


        // Finalizar PDF
        doc.end();

    } catch (err) {
        console.error("Error al generar boletín del alumno:", err);
        res.status(500).send('Error al generar el reporte.');
    }
};