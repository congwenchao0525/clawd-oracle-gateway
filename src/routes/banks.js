const { z } = require('zod');

function banksRoutes(fastify, _opts, done) {
  fastify.get(
    '/banks',
    {
      schema: {
        description: 'List banks from T_BANKS',
        tags: ['banks'],
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'integer', minimum: 1, maximum: 1000, default: 200 },
            offset: { type: 'integer', minimum: 0, default: 0 },
            q: { type: 'string', description: 'Search by name/swift code (case-insensitive)' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    n_bank_id: { type: 'number' },
                    v_bank_name: { type: ['string', 'null'] },
                    v_bank_swift_code: { type: ['string', 'null'] },
                  },
                },
              },
              limit: { type: 'integer' },
              offset: { type: 'integer' },
            },
          },
        },
      },
    },
    async (req) => {
      const Query = z.object({
        limit: z.coerce.number().int().min(1).max(1000).default(200),
        offset: z.coerce.number().int().min(0).default(0),
        q: z.string().optional(),
      });
      const { limit, offset, q } = Query.parse(req.query);

      if (fastify.config.MOCK_DB) {
        const items = [
          { n_bank_id: 1, v_bank_name: 'Mock Bank', v_bank_swift_code: 'MOCKPHMM' },
        ];
        return { items, limit, offset };
      }

      // Oracle 12c+: OFFSET/FETCH is supported.
      // Do not allow arbitrary SQL; keep this endpoint parameterized.
      let sql = `
        SELECT n_bank_id, v_bank_name, v_bank_swift_code
        FROM T_BANKS
      `;
      const binds = {
        offset,
        limit,
      };

      if (q && q.trim()) {
        binds.q = `%${q.trim()}%`;
        sql += `
          WHERE (UPPER(v_bank_name) LIKE UPPER(:q)
             OR UPPER(v_bank_swift_code) LIKE UPPER(:q))
        `;
      }

      sql += `
        ORDER BY n_bank_id
        OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
      `;

      const rows = await fastify.oracle.query(sql, binds);
      return { items: rows, limit, offset };
    }
  );

  done();
}

module.exports = banksRoutes;
