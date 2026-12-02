const pino = require('pino');

const logger = pino({
  level: 'info',

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      'password',
      'token',
      'authorization',
      'MONGO_URI',
      'req.headers.authorization',
      'req.headers.cookie',
      'req.body.password',
      'req.body.token'
    ],
    censor: '[REDACTED]'
  },

  base: {
    service: 'taskflow-api'
  }
});

module.exports = logger;