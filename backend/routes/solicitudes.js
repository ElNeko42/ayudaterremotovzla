const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// Crear solicitud (público)
router.post('/', async (req, res) => {
  try {
    const { tipo, prioridad, nombre_solicitante, telefono, direccion, zona_id, descripcion, cantidad_personas, lat, lng } = req.body;
    if (!tipo || !nombre_solicitante || !direccion || !descripcion) {
      return res.status(400).json({ error: 'Campos obligatorios: tipo, nombre, dirección, descripción' });
    }
    const { rows } = await pool.query(
      `INSERT INTO solicitudes (tipo, prioridad, nombre_solicitante, telefono, direccion, zona_id, descripcion, cantidad_personas, lat, lng)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id, tipo, estado, creado_en`,
      [tipo, prioridad || 'media', nombre_solicitante, telefono || null, direccion, zona_id || null, descripcion, cantidad_personas || 1, lat || null, lng || null]
    );
    res.status(201).json({ mensaje: 'Solicitud registrada. Te contactaremos pronto.', solicitud: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Error al registrar solicitud' });
  }
});

// Mapa público (incluye nombre y teléfono para poder contactar al solicitante)
router.get('/publico/mapa', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, tipo, prioridad, estado, descripcion, nombre_solicitante, telefono, lat, lng, creado_en
       FROM solicitudes
       WHERE lat IS NOT NULL AND lng IS NOT NULL AND estado != 'cancelada'
       ORDER BY creado_en DESC
       LIMIT 300`
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Error al obtener solicitudes' });
  }
});

// Listar solicitudes (admin)
router.get('/', auth, async (req, res) => {
  try {
    const { estado, tipo, prioridad, page = 1, limit = 50 } = req.query;
    let where = [];
    let params = [];
    if (estado) { params.push(estado); where.push(`s.estado = $${params.length}`); }
    if (tipo) { params.push(tipo); where.push(`s.tipo = $${params.length}`); }
    if (prioridad) { params.push(prioridad); where.push(`s.prioridad = $${params.length}`); }

    const offset = (page - 1) * limit;
    params.push(limit, offset);
    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const { rows } = await pool.query(
      `SELECT s.*, z.nombre AS zona_nombre
       FROM solicitudes s LEFT JOIN zonas z ON s.zona_id = z.id
       ${whereStr} ORDER BY
         CASE s.prioridad WHEN 'critica' THEN 1 WHEN 'alta' THEN 2 WHEN 'media' THEN 3 ELSE 4 END,
         s.creado_en DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const total = await pool.query(`SELECT COUNT(*) FROM solicitudes s ${whereStr}`, params.slice(0, -2));
    res.json({ solicitudes: rows, total: parseInt(total.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener solicitudes' });
  }
});

// Actualizar estado (admin)
router.patch('/:id', auth, async (req, res) => {
  try {
    const { estado, notas_admin, asignado_a } = req.body;
    const { rows } = await pool.query(
      `UPDATE solicitudes SET
        estado = COALESCE($1, estado),
        notas_admin = COALESCE($2, notas_admin),
        asignado_a = COALESCE($3, asignado_a)
       WHERE id = $4 RETURNING *`,
      [estado, notas_admin, asignado_a, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Solicitud no encontrada' });
    res.json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// Estadísticas públicas
router.get('/stats/resumen', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE estado = 'pendiente') AS pendientes,
        COUNT(*) FILTER (WHERE estado = 'en_proceso') AS en_proceso,
        COUNT(*) FILTER (WHERE estado = 'atendida') AS atendidas,
        COUNT(*) FILTER (WHERE prioridad = 'critica' AND estado != 'atendida') AS criticas,
        COUNT(*) AS total
      FROM solicitudes
    `);
    const porTipo = await pool.query(`
      SELECT tipo, COUNT(*) AS cantidad FROM solicitudes
      WHERE estado != 'cancelada' GROUP BY tipo ORDER BY cantidad DESC
    `);
    res.json({ ...stats.rows[0], por_tipo: porTipo.rows });
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
