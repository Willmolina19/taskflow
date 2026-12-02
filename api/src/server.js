const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const env = require('./config/env');
const logger = require('./config/logger');
const tareasRouter = require('./routes/tareas');

const app = express();

app.use(cors({
  origin: env.CORS_ORIGIN.split(',').map(o => o.trim())
}));

app.use(express.json());

// Logs estructurados de peticiones HTTP
app.use((req, res, next) => {
  const inicio = Date.now();

  res.on('finish', () => {
    logger.info({
      method: req.method,
      statusCode: res.statusCode,
      durationMs: Date.now() - inicio
    }, 'Peticion HTTP');
  });

  next();
});

// Health check de la API y MongoDB
app.get('/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database unavailable');
    }

    await mongoose.connection.db.admin().ping();

    return res.status(200).json({
      status: 'ok',
      db: 'connected'
    });
  } catch {
    return res.status(503).json({
      status: 'error',
      db: 'unavailable'
    });
  }
});

// Rutas
app.use('/api/tareas', tareasRouter);

app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada'
  });
});

// Conexion a MongoDB con reintentos
async function conectarConReintentos() {
  for (let intento = 1; intento <= env.MONGO_RETRIES; intento++) {
    try {
      await mongoose.connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000
      });

      logger.info('Conectado a MongoDB');
      return;
    } catch {
      logger.warn({
        intento,
        maxIntentos: env.MONGO_RETRIES
      }, 'Fallo de conexion a MongoDB');

      if (intento === env.MONGO_RETRIES) {
        throw new Error('Database connection failed');
      }

      await new Promise(resolve =>
        setTimeout(resolve, env.MONGO_RETRY_DELAY_MS)
      );
    }
  }
}

// Iniciar servidor
conectarConReintentos()
  .then(() => {
    app.listen(env.PORT, '0.0.0.0', () => {
      logger.info({
        port: env.PORT
      }, 'Servidor iniciado');
    });
  })
  .catch(() => {
    logger.fatal('No se pudo conectar a MongoDB');
    process.exit(1);
  });

// Apagado limpio
process.on('SIGTERM', async () => {
  logger.info('Cerrando conexion a MongoDB');
  await mongoose.connection.close();
  process.exit(0);
});