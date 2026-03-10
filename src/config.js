const { z } = require('zod');

const BaseSchema = z.object({
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(8787),
  LOG_LEVEL: z.string().default('info'),

  ORACLE_USER: z.string().optional(),
  ORACLE_PASSWORD: z.string().optional(),
  ORACLE_CONNECT_STRING: z.string().optional(),
  ORACLE_POOL_MIN: z.coerce.number().int().nonnegative().default(0),
  ORACLE_POOL_MAX: z.coerce.number().int().positive().default(4),
  ORACLE_POOL_INCREMENT: z.coerce.number().int().positive().default(1),

  MOCK_DB: z.coerce.boolean().default(false),
});

function loadConfig(env) {
  const parsed = BaseSchema.safeParse(env);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid config:\n${msg}`);
  }

  const cfg = parsed.data;
  if (!cfg.MOCK_DB) {
    const missing = ['ORACLE_USER', 'ORACLE_PASSWORD', 'ORACLE_CONNECT_STRING'].filter(
      (k) => !cfg[k]
    );
    if (missing.length) {
      throw new Error(`Invalid config: missing ${missing.join(', ')} (or set MOCK_DB=true)`);
    }
  }

  return cfg;
}

module.exports = { loadConfig };
