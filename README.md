# clawd-oracle-gateway

A small **private, read-only Oracle gateway** meant to run on **Server A (public EC2)** inside your VPC, so it can reach **Server B (Oracle, private)** via the VPC network.

This lets your bot/skills query Oracle without giving the Oracle host a public IP.

## What’s implemented (v0.1.0)

- `GET /health`
- `GET /docs` (Swagger UI)
- `GET /banks` → reads from `T_BANKS`

Table:

```sql
create table T_BANKS (
  n_bank_id NUMBER not null,
  v_bank_name VARCHAR2(100),
  v_bank_swift_code VARCHAR2(11)
)
```

## Run locally

```bash
cp .env.example .env
# edit .env
npm i
npm run dev
```

Open:
- http://localhost:8787/health
- http://localhost:8787/docs

## Deploy on Server A (simple)

1) Install Node.js 20+ / 22+
2) Copy project to A
3) Create `.env` (DO NOT commit it)
4) Run:

```bash
npm ci
npm start
```

## Oracle requirements

- Oracle listener on Server B: **private IP only**, port **1521**.
- Security Group on B: allow inbound `1521` from **A’s security group**.
- Create an Oracle user with **read-only** privileges.

## Notes on auth (planned)

You asked: employee chats in Telegram → enters password once → then bot can query only their own data.

This repo currently only contains the **DB gateway + first endpoint**.

Next step is to add:
- an identity mapping layer (telegram user id ↔ employee id)
- a login endpoint + session/JWT issuance
- row-level access controls for performance queries
