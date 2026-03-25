const crypto = require("node:crypto");
const postgres = require("postgres");

const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  "";

if (!connectionString) {
  throw new Error("缺少 DATABASE_URL，当前 Postgres 版本后端无法启动。");
}

const sql = postgres(connectionString, {
  max: Number(process.env.PG_POOL_SIZE || 5),
  idle_timeout: 20,
  connect_timeout: 15
});

const ready = initSchema();

async function initSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      openid TEXT NOT NULL UNIQUE,
      session_key TEXT NOT NULL DEFAULT '',
      session_token TEXT NOT NULL UNIQUE,
      nickname TEXT NOT NULL DEFAULT '镜湖旅人',
      avatar_url TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      premium_until TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS life_readings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      focus TEXT NOT NULL DEFAULT 'overall',
      question TEXT NOT NULL DEFAULT '',
      birthdate TEXT NOT NULL DEFAULT '',
      birthtime TEXT NOT NULL DEFAULT '',
      gender TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      selected_date TEXT NOT NULL DEFAULT '',
      headline TEXT NOT NULL DEFAULT '',
      overview TEXT NOT NULL DEFAULT '',
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      template_id TEXT NOT NULL,
      result_json TEXT NOT NULL,
      remind_time TEXT NOT NULL DEFAULT '08:30',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, template_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      order_no TEXT NOT NULL UNIQUE,
      plan_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL,
      provider TEXT NOT NULL,
      provider_order_id TEXT NOT NULL DEFAULT '',
      raw_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      paid_at TEXT NOT NULL DEFAULT ''
    )
  `;
}

function nowIso() {
  return new Date().toISOString();
}

async function pingDatabase() {
  await ready;
  await sql`SELECT 1 AS ok`;
  return true;
}

async function getUserByToken(token) {
  await ready;
  const rows = await sql`
    SELECT * FROM users WHERE session_token = ${token} LIMIT 1
  `;
  return rows[0] || null;
}

async function findUserByOpenid(openid) {
  await ready;
  const rows = await sql`
    SELECT * FROM users WHERE openid = ${openid} LIMIT 1
  `;
  return rows[0] || null;
}

async function upsertUserByOpenid({ openid, sessionKey = "", nickname = "镜湖旅人" }) {
  await ready;
  const existing = await findUserByOpenid(openid);
  const now = nowIso();

  if (existing) {
    await sql`
      UPDATE users
      SET session_key = ${sessionKey}, updated_at = ${now}
      WHERE id = ${existing.id}
    `;
    return findUserByOpenid(openid);
  }

  const sessionToken = `ml_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  await sql`
    INSERT INTO users (
      openid, session_key, session_token, nickname, avatar_url, city, premium_until, created_at, updated_at
    )
    VALUES (
      ${openid}, ${sessionKey}, ${sessionToken}, ${nickname}, '', '', '', ${now}, ${now}
    )
  `;
  return findUserByOpenid(openid);
}

async function updateUserProfile(userId, payload) {
  await ready;
  await sql`
    UPDATE users
    SET nickname = ${payload.nickname || "镜湖旅人"},
        city = ${payload.city || ""},
        updated_at = ${nowIso()}
    WHERE id = ${userId}
  `;
}

async function saveReading(userId, profile, reading) {
  await ready;
  await sql`
    INSERT INTO life_readings (
      user_id, focus, question, birthdate, birthtime, gender, city, selected_date, headline, overview, payload_json, created_at
    )
    VALUES (
      ${userId},
      ${profile.focus || "overall"},
      ${profile.question || ""},
      ${profile.birthdate || ""},
      ${profile.birthtime || ""},
      ${profile.gender || ""},
      ${profile.city || ""},
      ${profile.selectedDate || ""},
      ${reading.headline || ""},
      ${reading.overview || ""},
      ${JSON.stringify(reading)},
      ${nowIso()}
    )
  `;
}

async function listReadings(userId, limit = 20) {
  await ready;
  return sql`
    SELECT id, focus, question, selected_date, headline, overview, created_at
    FROM life_readings
    WHERE user_id = ${userId}
    ORDER BY id DESC
    LIMIT ${limit}
  `;
}

async function saveSubscription(userId, payload) {
  await ready;
  const now = nowIso();
  await sql`
    INSERT INTO subscriptions (
      user_id, template_id, result_json, remind_time, created_at, updated_at
    )
    VALUES (
      ${userId},
      ${payload.templateId},
      ${JSON.stringify(payload.result || {})},
      ${payload.remindTime || "08:30"},
      ${now},
      ${now}
    )
    ON CONFLICT (user_id, template_id) DO UPDATE SET
      result_json = EXCLUDED.result_json,
      remind_time = EXCLUDED.remind_time,
      updated_at = EXCLUDED.updated_at
  `;
}

async function listSubscriptions(userId) {
  await ready;
  const rows = await sql`
    SELECT template_id, result_json, remind_time, updated_at
    FROM subscriptions
    WHERE user_id = ${userId}
    ORDER BY id DESC
  `;

  return rows.map((item) => ({
    ...item,
    result: JSON.parse(item.result_json)
  }));
}

async function createOrder(userId, order) {
  await ready;
  const now = nowIso();
  await sql`
    INSERT INTO orders (
      user_id, order_no, plan_id, amount, status, provider, provider_order_id, raw_json, created_at, updated_at, paid_at
    )
    VALUES (
      ${userId},
      ${order.orderNo},
      ${order.planId},
      ${order.amount},
      ${order.status},
      ${order.provider},
      ${order.providerOrderId || ""},
      ${JSON.stringify(order.raw || {})},
      ${now},
      ${now},
      ${order.paidAt || ""}
    )
  `;
}

async function markOrderPaid(orderNo, providerOrderId, raw) {
  await ready;
  const order = await getOrderByNo(orderNo);
  if (!order) return null;

  const paidAt = nowIso();
  await sql.begin(async (tx) => {
    await tx`
      UPDATE orders
      SET status = 'paid',
          provider_order_id = ${providerOrderId || ""},
          raw_json = ${JSON.stringify(raw || {})},
          updated_at = ${paidAt},
          paid_at = ${paidAt}
      WHERE order_no = ${orderNo}
    `;

    const premiumUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    await tx`
      UPDATE users
      SET premium_until = ${premiumUntil},
          updated_at = ${paidAt}
      WHERE id = ${order.user_id}
    `;
  });

  return getOrderByNo(orderNo);
}

async function getOrderByNo(orderNo) {
  await ready;
  const rows = await sql`
    SELECT * FROM orders WHERE order_no = ${orderNo} LIMIT 1
  `;
  return rows[0] || null;
}

module.exports = {
  sql,
  ready,
  pingDatabase,
  nowIso,
  getUserByToken,
  upsertUserByOpenid,
  updateUserProfile,
  saveReading,
  listReadings,
  saveSubscription,
  listSubscriptions,
  createOrder,
  markOrderPaid,
  getOrderByNo
};
