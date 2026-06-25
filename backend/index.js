require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/solicitudes', require('./routes/solicitudes'));
app.use('/api/edificios', require('./routes/edificios'));
app.use('/api/voluntarios', require('./routes/voluntarios'));
app.use('/api/centros', require('./routes/centros'));
app.use('/api/zonas', require('./routes/zonas'));
app.use('/api/actualizaciones', require('./routes/actualizaciones'));
app.use('/api/stats', require('./routes/stats'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'AyudaTerremotoVzla' }));

app.listen(process.env.PORT || 3500, () => {
  console.log(`API corriendo en puerto ${process.env.PORT || 3500}`);
});
