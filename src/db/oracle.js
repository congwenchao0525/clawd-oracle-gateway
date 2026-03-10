const oracledb = require('oracledb');

async function createOraclePool(cfg, logger) {
  // Recommended for Oracle DB: return rows as objects
  oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

  const pool = await oracledb.createPool({
    user: cfg.ORACLE_USER,
    password: cfg.ORACLE_PASSWORD,
    connectString: cfg.ORACLE_CONNECT_STRING,
    poolMin: cfg.ORACLE_POOL_MIN,
    poolMax: cfg.ORACLE_POOL_MAX,
    poolIncrement: cfg.ORACLE_POOL_INCREMENT,
  });

  logger.info(
    {
      connectString: cfg.ORACLE_CONNECT_STRING,
      poolMin: cfg.ORACLE_POOL_MIN,
      poolMax: cfg.ORACLE_POOL_MAX,
    },
    'Oracle pool created'
  );

  return pool;
}

async function closeOraclePool(pool, logger) {
  if (!pool) return;
  try {
    await pool.close(10);
    logger.info('Oracle pool closed');
  } catch (err) {
    logger.error({ err }, 'Failed to close Oracle pool');
  }
}

async function query(pool, sql, binds = {}, options = {}) {
  const conn = await pool.getConnection();
  try {
    const res = await conn.execute(sql, binds, options);
    return res.rows || [];
  } finally {
    await conn.close();
  }
}

module.exports = { createOraclePool, closeOraclePool, query };
