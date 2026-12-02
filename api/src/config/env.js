const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum([
    'development',
    'production',
    'test'
  ]).default('development'),

  PORT: z.coerce.number().int().min(1).max(65535),

  MONGO_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),

  CORS_ORIGIN: z.string().trim().min(1),

  MONGO_RETRIES: z.coerce.number().int().positive().default(5),

  MONGO_RETRY_DELAY_MS: z.coerce.number().int().positive().default(3000),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(JSON.stringify({
    level: 'error',
    message: 'Configuracion de entorno invalida',
    variables: result.error.issues.map(issue => issue.path.join('.'))
  }));

  process.exit(1);
}

module.exports = result.data;