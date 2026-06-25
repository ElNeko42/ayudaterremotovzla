const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, z.nombre AS zona_nombre,
        json_agg(json_build_object('articulo', i.articulo, 'cantidad', i.cantidad, 'unidad', i.unidad, 'categoria', i.categoria))
          FILTER (WHERE i.id IS NOT NULL) AS inventario
       FROM centros_distribucion c
       LEFT JOIN zonas z ON c.zona_id = z.id
       LEFT JOIN inventario i ON i.centro_id = c.id
       WHERE c.activo = true
       GROUP BY c.id, z.nombre ORDER BY c.nombre`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { nombre, tipo, direccion, zona_id, responsable, telefono, horario, capacidad, lat, lng } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO centros_distribucion (nombre, tipo, direccion, zona_id, responsable, telefono, horario, capacidad, lat, lng)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [nombre, tipo, direccion, zona_id, responsable, telefono, horario, capacidad, lat, lng]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error al crear centro' });
  }
});

router.post('/:id/inventario', auth, async (req, res) => {
  try {
    const { articulo, categoria, cantidad, unidad } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO inventario (centro_id, articulo, categoria, cantidad, unidad)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT DO NOTHING RETURNING *`,
      [req.params.id, articulo, categoria, cantidad, unidad]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
