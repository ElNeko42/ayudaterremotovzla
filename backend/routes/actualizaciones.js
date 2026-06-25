const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.*, u.nombre AS autor_nombre FROM actualizaciones a
       LEFT JOIN usuarios u ON a.autor_id = u.id
       WHERE a.publicado = true ORDER BY a.creado_en DESC LIMIT 20`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { titulo, contenido, tipo } = req.body;
    if (!titulo || !contenido) return res.status(400).json({ error: 'Título y contenido requeridos' });
    const { rows } = await pool.query(
      `INSERT INTO actualizaciones (titulo, contenido, tipo, autor_id) VALUES ($1,$2,$3,$4) RETURNING *`,
      [titulo, contenido, tipo || 'informacion', req.user.id]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('UPDATE actualizaciones SET publicado = false WHERE id = $1', [req.params.id]);
    res.json({ mensaje: 'Actualización eliminada' });
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
