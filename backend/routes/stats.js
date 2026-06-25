const router = require('express').Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const [solicitudes, edificios, voluntarios, centros] = await Promise.all([
      pool.query(`SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE estado = 'pendiente') AS pendientes,
        COUNT(*) FILTER (WHERE estado = 'atendida') AS atendidas,
        COUNT(*) FILTER (WHERE prioridad = 'critica' AND estado != 'atendida') AS criticas
        FROM solicitudes`),
      pool.query(`SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE estado = 'derrumbado') AS derrumbados,
        SUM(personas_atrapadas) AS personas_atrapadas,
        SUM(personas_evacuadas) AS personas_evacuadas
        FROM edificios`),
      pool.query(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE estado = 'disponible') AS disponibles FROM voluntarios`),
      pool.query(`SELECT COUNT(*) AS total FROM centros_distribucion WHERE activo = true`),
    ]);

    res.json({
      solicitudes: solicitudes.rows[0],
      edificios: edificios.rows[0],
      voluntarios: voluntarios.rows[0],
      centros: centros.rows[0],
    });
  } catch {
    res.status(500).json({ error: 'Error' });
  }
});

module.exports = router;
