const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.NODE_ENV === 'production'
  ? '/data/data.db'
  : path.join(__dirname, '..', 'data.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.exec(schema);
  }
  return db;
}

// ─── Users ────────────────────────────────────────────────────────────────────

function getUser(telegramId) {
  return getDb().prepare('SELECT * FROM users WHERE telegram_id = ?').get(telegramId);
}

function createUser({ telegramId, username, firstName, invitedBy }) {
  return getDb().prepare(`
    INSERT OR IGNORE INTO users (telegram_id, username, first_name, invited_by)
    VALUES (?, ?, ?, ?)
  `).run(telegramId, username || null, firstName, invitedBy || null);
}

function updateUser(telegramId, fields) {
  const keys = Object.keys(fields);
  const set = keys.map(k => `${k} = ?`).join(', ');
  const vals = keys.map(k => fields[k]);
  return getDb().prepare(`UPDATE users SET ${set} WHERE telegram_id = ?`).run(...vals, telegramId);
}

function getAllUsers() {
  return getDb().prepare('SELECT telegram_id, username, first_name FROM users').all();
}

function getUserCount() {
  return getDb().prepare('SELECT COUNT(*) as cnt FROM users').get().cnt;
}

function getTopUsers(limit = 10) {
  return getDb().prepare(`
    SELECT telegram_id, username, first_name, referrals_count
    FROM users
    ORDER BY referrals_count DESC
    LIMIT ?
  `).all(limit);
}

// ─── Referrals ────────────────────────────────────────────────────────────────

function getReferrals(inviterId) {
  return getDb().prepare(`
    SELECT invited_name FROM referrals
    WHERE inviter_id = ?
    ORDER BY created_at DESC
  `).all(inviterId);
}

function referralExists(invitedId) {
  return !!getDb().prepare('SELECT 1 FROM referrals WHERE invited_id = ?').get(invitedId);
}

function addReferral(inviterId, invitedId, invitedName) {
  const trx = getDb().transaction(() => {
    getDb().prepare(`
      INSERT INTO referrals (inviter_id, invited_id, invited_name)
      VALUES (?, ?, ?)
    `).run(inviterId, invitedId, invitedName);
    getDb().prepare(`
      UPDATE users SET referrals_count = referrals_count + 1
      WHERE telegram_id = ?
    `).run(inviterId);
  });
  trx();
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

function addReward(userId, inviteLink, rewardLevel) {
  getDb().prepare(`
    INSERT INTO rewards (user_id, invite_link, reward_level)
    VALUES (?, ?, ?)
  `).run(userId, inviteLink, rewardLevel);
  getDb().prepare(`
    UPDATE users SET rewards_claimed = rewards_claimed + 1
    WHERE telegram_id = ?
  `).run(userId);
}

module.exports = {
  getDb,
  getUser,
  createUser,
  updateUser,
  getAllUsers,
  getUserCount,
  getTopUsers,
  getReferrals,
  referralExists,
  addReferral,
  addReward,
};
