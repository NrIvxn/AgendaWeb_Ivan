const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/categorias — Obtener todas las categorías
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categorias ORDER BY nombre ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;