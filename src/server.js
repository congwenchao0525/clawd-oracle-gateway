const Fastify = require('fastify');
const swagger = require('@fastify/swagger');
const swaggerUI = require('@fastify/swagger-ui');
require('dotenv').config();

const { loadConfig } = require('./config');
const { createOraclePool, closeOraclePool, query } = require('./db/oracle');
const banksRoutes = require('./routes/banks');

async function buildServer() {
  const config = loadConfig(process.env);

  const app = Fastify({
    logger: {
      level: config.LOG_LEVEL,
    },
  });

  app.decorate('config', config);

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Clawd Oracle Gateway',
        description: 'A private Oracle read-only gateway (run in VPC) for bots/skills',
        version: '0.1.0',
      },
    },
  });
  await app.register(swaggerUI, { routePrefix: '/docs' });

  // Health
  app.get('/health', async () => ({ ok: true }));

  // DB
  let pool = null;
  if (!config.MOCK_DB) {
    pool = await createOraclePool(config, app.log);
  } else {
    app.log.warn('MOCK_DB=true: Oracle will NOT be used');
  }

  app.decorate('oracle', {
    query: async (sql, binds, options) => {
      if (config.MOCK_DB) return [];
      return query(pool, sql, binds, options);
    },
  });

  // Routes
  await app.register(banksRoutes);

  // Shutdown
  app.addHook('onClose', async () => {
    await closeOraclePool(pool, app.log);
  });

  return app;
}

async function main() {
  const app = await buildServer();
  const { HOST, PORT } = app.config;
  await app.listen({ host: HOST, port: PORT });
}

module.exports = { buildServer, main };

if (require.main === module) {
  main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
}
