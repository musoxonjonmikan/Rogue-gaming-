const db = require('../database/db');
const { adminOnly } = require('../middlewares/auth');
const { displayName } = require('../utils/format');

// /stats — quick overview
async function statsCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  const total = db.getUserCount();
  const top = db.getTopUsers(1)[0];
  const topName = top ? displayName(top) : '—';

  await ctx.reply(
    `📊 <b>Bot Statistikasi</b>\n\n` +
    `👤 Jami foydalanuvchilar: <b>${total}</b>\n` +
    `🏆 Top taklif: <b>${topName}</b> (${top?.referrals_count || 0} ta)`,
    { parse_mode: 'HTML' }
  );
}

// /insights — detailed
async function insightsCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  const total = db.getUserCount();
  const allUsers = db.getAllUsers();
  const withReferrals = db.getDb()
    .prepare('SELECT COUNT(*) as cnt FROM users WHERE referrals_count > 0').get().cnt;
  const totalRefs = db.getDb()
    .prepare('SELECT COUNT(*) as cnt FROM referrals').get().cnt;
  const totalRewards = db.getDb()
    .prepare('SELECT COUNT(*) as cnt FROM rewards').get().cnt;

  await ctx.reply(
    `📈 <b>Batafsil Ma'lumot</b>\n\n` +
    `👥 Jami users: <b>${total}</b>\n` +
    `🔗 Referrallar qilganlar: <b>${withReferrals}</b>\n` +
    `📋 Jami referrallar: <b>${totalRefs}</b>\n` +
    `🏅 Berilgan sovrinlar: <b>${totalRewards}</b>`,
    { parse_mode: 'HTML' }
  );
}

// /users — list all users (paginated, max 50)
async function usersCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  const users = db.getDb()
    .prepare('SELECT * FROM users ORDER BY created_at DESC LIMIT 50').all();

  if (!users.length) return ctx.reply('Hozircha foydalanuvchi yo\'q.');

  const lines = users.map((u, i) => {
    const name = u.username ? `@${u.username}` : u.first_name;
    return `${i + 1}. ${name} — ${u.referrals_count} ref`;
  });

  await ctx.reply(
    `👤 <b>Foydalanuvchilar (so'nggi 50)</b>\n\n` + lines.join('\n'),
    { parse_mode: 'HTML' }
  );
}

// /top — leaderboard
async function topCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  const top = db.getTopUsers(10);
  if (!top.length) return ctx.reply('Hozircha ma\'lumot yo\'q.');

  const medals = ['🥇', '🥈', '🥉'];
  const lines = top.map((u, i) => {
    const medal = medals[i] || `${i + 1}.`;
    const name = u.username ? `@${u.username}` : u.first_name;
    return `${medal} ${name} — <b>${u.referrals_count}</b> ta taklif`;
  });

  await ctx.reply(
    `🏆 <b>Top 10 Taklif Qiluvchilar</b>\n\n` + lines.join('\n'),
    { parse_mode: 'HTML' }
  );
}

// /broadcast — send message to all users
async function broadcastCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  const text = ctx.message.text.replace(/^\/broadcast\s*/, '').trim();
  if (!text) return ctx.reply('Xabar matni kiriting:\n/broadcast Salom hammaga!');

  const users = db.getAllUsers();
  let sent = 0, failed = 0;

  await ctx.reply(`📤 Xabar yuborilmoqda ${users.length} ta foydalanuvchiga...`);

  for (const user of users) {
    try {
      await ctx.telegram.sendMessage(user.telegram_id, `📢 <b>Rogue Gaming</b>\n\n${text}`, {
        parse_mode: 'HTML',
      });
      sent++;
    } catch {
      failed++;
    }
    // Rate limit: ~30 messages/sec for groups, be safe
    if (sent % 25 === 0) await sleep(1000);
  }

  await ctx.reply(`✅ Yuborildi: ${sent}\n❌ Xato: ${failed}`);
}

// /panel — admin panel overview
async function panelCommand(ctx) {
  if (ctx.from.id !== require('../config').ADMIN_ID) return ctx.reply('⛔ Ruxsat yo\'q.');

  await ctx.reply(
    `🛡️ <b>Admin Panel — Rogue Gaming Bot</b>\n\n` +
    `Mavjud buyruqlar:\n\n` +
    `📊 /stats — Qisqa statistika\n` +
    `📈 /insights — Batafsil ma'lumot\n` +
    `👥 /users — Foydalanuvchilar ro'yxati\n` +
    `🏆 /top — Top referrallar\n` +
    `📤 /broadcast [matn] — Hamma ga xabar\n` +
    `🛡️ /panel — Admin panel`,
    { parse_mode: 'HTML' }
  );
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  statsCommand,
  insightsCommand,
  usersCommand,
  topCommand,
  broadcastCommand,
  panelCommand,
};
