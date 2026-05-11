require('dotenv').config();
const { Telegraf } = require('telegraf');
const http = require('http');
const config = require('./config');

if (!config.BOT_TOKEN) {
  console.error('❌ BOT_TOKEN is missing in .env');
  process.exit(1);
}

const bot = new Telegraf(config.BOT_TOKEN);

// ─── Handlers ──────────────────────────────────────────────────────────────────
const { handleStart } = require('./handlers/startHandler');
const { handleCheckSubscription, handleRefreshDashboard } = require('./handlers/callbackHandler');
const {
  statsCommand,
  insightsCommand,
  usersCommand,
  topCommand,
  broadcastCommand,
  panelCommand,
} = require('./commands/admin');

// ─── Commands ──────────────────────────────────────────────────────────────────
bot.start(handleStart);
bot.command('stats', statsCommand);
bot.command('insights', insightsCommand);
bot.command('users', usersCommand);
bot.command('top', topCommand);
bot.command('broadcast', broadcastCommand);
bot.command('panel', panelCommand);

// ─── Callbacks ─────────────────────────────────────────────────────────────────
bot.action('check_subscription', handleCheckSubscription);
bot.action('refresh_dashboard', handleRefreshDashboard);

// ─── Error handling ────────────────────────────────────────────────────────────
bot.catch((err, ctx) => {
  console.error(`Error for ${ctx.updateType}:`, err.message);
});

// ─── HTTP Server (Render bepul tier uchun) ─────────────────────────────────────
const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('🎮 Rogue Gaming Bot ishlayapti!');
});

server.listen(PORT, () => {
  console.log(`🌐 HTTP server port ${PORT} da ishlamoqda`);
});

// ─── Launch ────────────────────────────────────────────────────────────────────
async function launch() {
  try {
    await bot.launch({ dropPendingUpdates: true });
    console.log(`✅ @${config.BOT_USERNAME} ishga tushdi!`);
  } catch (err) {
    console.error('❌ Bot launch xatosi:', err.message);
    process.exit(1);
  }
}

launch();

// Graceful shutdown
process.once('SIGINT', () => { bot.stop('SIGINT'); server.close(); });
process.once('SIGTERM', () => { bot.stop('SIGTERM'); server.close(); });
