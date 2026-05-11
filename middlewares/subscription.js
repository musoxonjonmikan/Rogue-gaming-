const config = require('../config');
const { subscriptionKeyboard } = require('../keyboards');

async function checkSubscription(ctx) {
  const userId = ctx.from?.id;
  if (!userId) return false;

  try {
    const [m1, m2] = await Promise.all([
      ctx.telegram.getChatMember(config.CHANNEL_1, userId),
      ctx.telegram.getChatMember(config.CHANNEL_2, userId),
    ]);
    const allowed = ['member', 'administrator', 'creator'];
    return allowed.includes(m1.status) && allowed.includes(m2.status);
  } catch {
    return false;
  }
}

async function requireSubscription(ctx, next) {
  // Only enforce for regular users (not admin)
  if (ctx.from?.id === config.ADMIN_ID) return next();

  const subscribed = await checkSubscription(ctx);
  if (subscribed) return next();

  const text =
    `⚠️ <b>Botdan foydalanish uchun quyidagi kanallarga a'zo bo'ling:</b>\n\n` +
    `Ikkala kanalga a'zo bo'lgach, ✅ <b>Tekshirish</b> tugmasini bosing.`;

  if (ctx.callbackQuery) {
    await ctx.answerCbQuery('❌ Avval kanallarga a\'zo bo\'ling!', { show_alert: true });
    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      ...subscriptionKeyboard(),
    }).catch(() => ctx.reply(text, { parse_mode: 'HTML', ...subscriptionKeyboard() }));
  } else {
    await ctx.reply(text, { parse_mode: 'HTML', ...subscriptionKeyboard() });
  }
}

module.exports = { checkSubscription, requireSubscription };
