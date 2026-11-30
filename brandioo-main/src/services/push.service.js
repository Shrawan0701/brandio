import pool from "../config/db.js";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const EXPO_TOKEN_REGEX = /^(ExponentPushToken|ExpoPushToken)\[[^\]]+\]$/;

export const isValidExpoPushToken = (token) =>
  typeof token === "string" && EXPO_TOKEN_REGEX.test(token.trim());

export const registerPushTokenDB = async (userId, { token, platform = "unknown", deviceName = null }) => {
  const cleanToken = String(token || "").trim();
  if (!isValidExpoPushToken(cleanToken)) {
    const err = new Error("Invalid Expo push token");
    err.status = 400;
    throw err;
  }

  const cleanPlatform = String(platform || "unknown").trim().slice(0, 20) || "unknown";
  const cleanDevice = deviceName ? String(deviceName).trim().slice(0, 120) : null;

  const { rows } = await pool.query(
    `INSERT INTO push_tokens (user_id, token, platform, device_name, updated_at)
     VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
     ON CONFLICT (token) DO UPDATE
       SET user_id = EXCLUDED.user_id,
           platform = EXCLUDED.platform,
           device_name = COALESCE(EXCLUDED.device_name, push_tokens.device_name),
           updated_at = CURRENT_TIMESTAMP
     RETURNING id, token, platform, device_name, updated_at`,
    [userId, cleanToken, cleanPlatform, cleanDevice]
  );

  return rows[0];
};

export const unregisterPushTokenDB = async (userId, token) => {
  const cleanToken = String(token || "").trim();
  if (!cleanToken) return 0;

  const { rowCount } = await pool.query(
    `DELETE FROM push_tokens WHERE user_id = $1 AND token = $2`,
    [userId, cleanToken]
  );
  return rowCount;
};

export const sendPushToUser = async (userId, { title, body, data = {} }) => {
  if (!userId || !title || !body) return { sent: 0 };

  const { rows } = await pool.query(
    `SELECT token FROM push_tokens WHERE user_id = $1`,
    [userId]
  );
  if (!rows.length) return { sent: 0 };

  const messages = rows.map((row) => ({
    to: row.token,
    sound: "default",
    priority: "high",
    channelId: data.channelId || "default",
    title: String(title).slice(0, 120),
    body: String(body).slice(0, 300),
    data
  }));

  const invalidTokens = [];
  let sent = 0;

  for (let i = 0; i < messages.length; i += 100) {
    const batch = messages.slice(i, i + 100);
    const res = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(batch)
    });

    if (!res.ok) continue;
    const json = await res.json().catch(() => null);
    const tickets = Array.isArray(json?.data) ? json.data : [];

    tickets.forEach((ticket, idx) => {
      if (ticket?.status === "ok") {
        sent += 1;
      } else if (ticket?.details?.error === "DeviceNotRegistered") {
        invalidTokens.push(batch[idx].to);
      }
    });
  }

  if (invalidTokens.length) {
    await pool.query(
      `DELETE FROM push_tokens WHERE user_id = $1 AND token = ANY($2::text[])`,
      [userId, invalidTokens]
    ).catch(() => {});
  }

  return { sent, pruned: invalidTokens.length };
};
