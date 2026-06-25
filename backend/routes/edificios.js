const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// Listar edificios (público)
router.get('/', async (req, res) => {
  try {
    const { estado, zona_id } = req.query;
    let where = [];
    let params = [];
    if (estado) { params.push(estado); where.push(`e.estado = $${params.length}`); }
    if (zona_id) { params.push(zona_id); where.push(`e.zona_id = $${params.length}`); }
    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const { rows } = await pool.query(
      `SELECT e.*, z.nombre AS zona_nombre
       FROM edificios e LEFT JOIN zonas z ON e.zona_id = z.id
       ${whereStr} ORDER BY
         CASE e.estado WHEN 'derrumbado' THEN 1 WHEN 'dañado_grave' THEN 2 WHEN 'dañado_leve' THEN 3 ELSE 4 END,
         e.actualizado_en DESC`,
      params
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error al obtener edificios' });
  }
});

// Reportar edificio (público)
router.post('/', async (req, res) => {
  try {
    const { nombre, tipo, direccion, zona_id, estado, personas_atrapadas, personas_evacuadas, descripcion, lat, lng, reportado_por } = req.body;
    if (!nombre || !direccion || !estado) {
      return res.status(400).json({ error: 'Nombre, dirección y estado son obligatorios' });
    }
    const { rows } = await pool.query(
      `INSERT INTO edificios (nombre, tipo, direccion, zona_id, estado, personas_atrapadas, personas_evacuadas, descripcion, lat, lng, reportado_por)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id, estado, creado_en`,
      [nombre, tipo, direccion, zona_id, estado, personas_atrapadas || 0, personas_evacuadas || 0, descripcion, lat, lng, reportado_por]
    );
    res.status(201).json({ mensaje: 'Edificio reportado. Será verificado por nuestro equipo.', edificio: rows[0] });
  } catch {
    res.status(500).json({ error: 'Error al registrar edificio' });
  }
});

// Actualizar edificio (admin)
router.patch('/:id', auth, async (req, res) => {
  try {
    const { estado, personas_atrapadas, personas_evacuadas, descripcion, verificado } = req.body;
    const { rows } = await pool.query(
      `UPDATE edificios SET
        estado = COALESCE($1, estado),
        personas_atrapadas = COALESCE($2, personas_atrapadas),
        personas_evacuadas = COALESCE($3, personas_evacuadas),
        descripcion = COALESCE($4, descripcion),
        verificado = COALESCE($5, verificado)
       WHERE id = $6 RETURNING *`,
      [estado, personas_atrapadas, personas_evacuadas, descripcion, verificado, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Edificio no encontrado' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// Stats edificios (público)
router.get('/stats/resumen', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE estado = 'derrumbado') AS derrumbados,
        COUNT(*) FILTER (WHERE estado = 'dañado_grave') AS dañados_grave,
        COUNT(*) FILTER (WHERE estado = 'dañado_leve') AS dañados_leve,
        COUNT(*) FILTER (WHERE estado = 'habitable') AS habitables,
        SUM(personas_atrapadas) AS total_atrapadas,
        SUM(personas_evacuadas) AS total_evacuadas,
        COUNT(*) AS total
      FROM edificios
    `);
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
