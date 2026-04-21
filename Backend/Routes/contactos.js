const express = require('express');
const router  = express.Router();
const db      = require('../db');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// ── Configuración de subida de imágenes ──────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5MB
  fileFilter: (req, file, cb) => {
    const permitidos = /jpeg|jpg|png|webp/;
    const esValido   = permitidos.test(path.extname(file.originalname).toLowerCase());
    esValido ? cb(null, true) : cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
  }
});

// ── GET /api/contactos ── Obtener todos (con filtros opcionales) ──
router.get('/', async (req, res) => {
  try {
    const { buscar, categoria_id, favorito } = req.query;

    let sql = `
        SELECT c.*, cat.nombre AS categoria_nombre,
        DATE_FORMAT(c.fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento
        FROM contactos c
        LEFT JOIN categorias cat ON c.categoria_id = cat.id
        WHERE 1=1
`;
    const params = [];

    // Filtro de búsqueda por nombre, teléfono o email
    if (buscar) {
      sql += ' AND (c.nombre LIKE ? OR c.telefono LIKE ? OR c.email LIKE ?)';
      const term = `%${buscar}%`;
      params.push(term, term, term);
    }

    // Filtro por categoría
    if (categoria_id) {
      sql += ' AND c.categoria_id = ?';
      params.push(categoria_id);
    }

    // Filtro por favoritos
    if (favorito === '1') {
      sql += ' AND c.favorito = 1';
    }

    sql += ' ORDER BY c.favorito DESC, c.nombre ASC';

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/contactos/cumpleanos ── Próximos cumpleaños (30 días) ─
router.get('/cumpleanos', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, nombre, imagen_url, fecha_nacimiento,
        DATE_FORMAT(fecha_nacimiento, '%d/%m') AS dia_mes,
        YEAR(CURDATE()) - YEAR(fecha_nacimiento) AS edad
      FROM contactos
      WHERE fecha_nacimiento IS NOT NULL
        AND DAYOFYEAR(
              DATE(CONCAT(YEAR(CURDATE()), '-',
                MONTH(fecha_nacimiento), '-',
                DAY(fecha_nacimiento)))
            ) BETWEEN DAYOFYEAR(CURDATE()) AND DAYOFYEAR(CURDATE()) + 30
      ORDER BY DAYOFYEAR(DATE(CONCAT(YEAR(CURDATE()), '-',
        MONTH(fecha_nacimiento), '-', DAY(fecha_nacimiento))))
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/contactos/:id ── Obtener uno ────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
        SELECT c.*, cat.nombre AS categoria_nombre,
          DATE_FORMAT(c.fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento
        FROM contactos c
        LEFT JOIN categorias cat ON c.categoria_id = cat.id
        WHERE c.id = ?
      `, [req.params.id]);

    if (rows.length === 0)
      return res.status(404).json({ error: 'Contacto no encontrado' });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/contactos ── Crear contacto ────────────────────────
router.post('/', upload.single('imagen'), async (req, res) => {
  const { nombre, telefono, telefono2, email,
          direccion, fecha_nacimiento, categoria_id,
          favorito, notas } = req.body;

  const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const [result] = await db.query(`
      INSERT INTO contactos
        (nombre, telefono, telefono2, email, direccion,
         fecha_nacimiento, categoria_id, favorito, imagen_url, notas)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [nombre, telefono, telefono2 || null, email || null,
        direccion || null, fecha_nacimiento || null,
        categoria_id || null, favorito ? 1 : 0,
        imagen_url, notas || null]);

    res.status(201).json({ id: result.insertId, mensaje: 'Contacto creado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/contactos/:id ── Editar contacto ────────────────────
router.put('/:id', upload.single('imagen'), async (req, res) => {
  const { nombre, telefono, telefono2, email,
          direccion, fecha_nacimiento, categoria_id,
          favorito, notas, imagen_url_actual } = req.body;

  // Si sube imagen nueva, usarla; si no, conservar la anterior
  const imagen_url = req.file ? `/uploads/${req.file.filename}` : imagen_url_actual || null;

  // Si sube imagen nueva, borrar la anterior del disco
  if (req.file && imagen_url_actual) {
    const rutaAntigua = path.join(__dirname, '..', imagen_url_actual);
    if (fs.existsSync(rutaAntigua)) fs.unlinkSync(rutaAntigua);
  }

  try {
    await db.query(`
      UPDATE contactos SET
        nombre=?, telefono=?, telefono2=?, email=?, direccion=?,
        fecha_nacimiento=?, categoria_id=?, favorito=?, imagen_url=?, notas=?
      WHERE id=?
    `, [nombre, telefono, telefono2 || null, email || null,
        direccion || null, fecha_nacimiento || null,
        categoria_id || null, favorito ? 1 : 0,
        imagen_url, notas || null, req.params.id]);

    res.json({ mensaje: 'Contacto actualizado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/contactos/:id/favorito ── Cambiar favorito rápido ─
router.patch('/:id/favorito', async (req, res) => {
  try {
    await db.query(
      'UPDATE contactos SET favorito = NOT favorito WHERE id = ?',
      [req.params.id]
    );
    res.json({ mensaje: 'Favorito actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/contactos/:id ── Eliminar contacto ───────────────
router.delete('/:id', async (req, res) => {
  try {
    // Obtener imagen para borrarla del disco
    const [rows] = await db.query(
      'SELECT imagen_url FROM contactos WHERE id = ?', [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: 'Contacto no encontrado' });

    const imagen = rows[0].imagen_url;
    if (imagen) {
      const ruta = path.join(__dirname, '..', imagen);
      if (fs.existsSync(ruta)) fs.unlinkSync(ruta);
    }

    await db.query('DELETE FROM contactos WHERE id = ?', [req.params.id]);
    res.json({ mensaje: 'Contacto eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;