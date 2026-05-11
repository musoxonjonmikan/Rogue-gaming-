const { Markup } = require('telegraf');
const config = require('../config');

function subscriptionKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.url('📢 Rogue Gaming', `https://t.me/${config.CHANNEL_1.replace('@', '')}`),
      Markup.button.url('🎉 Konkurs Kanal', `https://t.me/${config.CHANNEL_2.replace('@', '')}`),
    ],
    [Markup.button.callback('✅ Tekshirish', 'check_subscription')],
  ]);
}

function dashboardKeyboard(referralLink) {
  return Markup.inlineKeyboard([
    [Markup.button.url('🔗 Havola ulashish', `https://t.me/share/url?url=${encodeURIComponent(referralLink)}`)],
    [Markup.button.callback('🔄 Yangilash', 'refresh_dashboard')],
  ]);
}

module.exports = { subscriptionKeyboard, dashboardKeyboard };
