const router = require('express').Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM zonas ORDER BY nivel_afectacion, nombre');
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
