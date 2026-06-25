const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.post('/', async (req, res) => {
  try {
    const { nombre, cedula, telefono, email, zona_id, habilidades, disponibilidad, tiene_vehiculo, notas } = req.body;
    if (!nombre || !telefono) return res.status(400).json({ error: 'Nombre y teléfono son obligatorios' });

    const { rows } = await pool.query(
      `INSERT INTO voluntarios (nombre, cedula, telefono, email, zona_id, habilidades, disponibilidad, tiene_vehiculo, notas)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id, nombre, creado_en`,
      [nombre, cedula, telefono, email, zona_id, habilidades || [], disponibilidad || 'tiempo_completo', tiene_vehiculo || false, notas]
    );
    res.status(201).json({ mensaje: '¡Gracias por unirte! Te contactaremos pronto.', voluntario: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Ya existe un voluntario con esa cédula' });
    res.status(500).json({ error: 'Error al registrar voluntario' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const { estado } = req.query;
    let params = [];
    let where = '';
    if (estado) { params.push(estado); where = 'WHERE v.estado = $1'; }
    const { rows } = await pool.query(
      `SELECT v.*, z.nombre AS zona_nombre FROM voluntarios v
       LEFT JOIN zonas z ON v.zona_id = z.id ${where} ORDER BY v.creado_en DESC`,
      params
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const { estado, notas } = req.body;
    const { rows } = await pool.query(
      `UPDATE voluntarios SET estado = COALESCE($1, estado), notas = COALESCE($2, notas) WHERE id = $3 RETURNING *`,
      [estado, notas, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Voluntario no encontrado' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
