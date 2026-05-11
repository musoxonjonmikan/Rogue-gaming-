const db = require('../database/db');
const { checkSubscription } = require('../middlewares/subscription');
const { subscriptionKeyboard, dashboardKeyboard } = require('../keyboards');
const { getReferralLink, buildDashboardText, processPendingReferral } = require('../services/referralService');
const { checkAndIssueReward } = require('../services/rewardService');

async function sendOrUpdateDashboard(ctx, user) {
  const referrals = db.getReferrals(user.telegram_id);
  const freshUser = db.getUser(user.telegram_id);
  const link = getReferralLink(freshUser.telegram_id);
  const text = buildDashboardText(freshUser, referrals);
  const keyboard = dashboardKeyboard(link);

  if (freshUser.dashboard_message_id) {
    try {
      await ctx.telegram.editMessageText(
        freshUser.telegram_id,
        freshUser.dashboard_message_id,
        null,
        text,
        { parse_mode: 'HTML', ...keyboard }
      );
      return;
    } catch {
      // Message too old or deleted — send new one
    }
  }

  const sent = await ctx.reply(text, { parse_mode: 'HTML', ...keyboard });
  db.updateUser(freshUser.telegram_id, { dashboard_message_id: sent.message_id });
}

async function handleStart(ctx) {
  const from = ctx.from;
  if (!from || from.is_bot) return;

  // Parse referral param
  const payload = ctx.startPayload;
  const invitedBy = payload && /^\d+$/.test(payload) ? parseInt(payload, 10) : null;

  // Check subscription first
  const subscribed = await checkSubscription(ctx);
  if (!subscribed) {
    const text =
      `⚠️ <b>Botdan foydalanish uchun quyidagi kanallarga a'zo bo'ling:</b>\n\n` +
      `Ikkala kanalga a'zo bo'lgach, ✅ <b>Tekshirish</b> tugmasini bosing.`;

    // Store pending referral in session via payload in DB if user not registered
    // We'll register after they confirm subscription
    await ctx.reply(text, { parse_mode: 'HTML', ...subscriptionKeyboard() });

    // Create user as "pending" if not exists so we can track invited_by
    const existing = db.getUser(from.id);
    if (!existing) {
      db.createUser({
        telegramId: from.id,
        username: from.username || null,
        firstName: from.first_name || 'Foydalanuvchi',
        invitedBy: invitedBy,
      });
    }
    return;
  }

  // Already subscribed
  const existing = db.getUser(from.id);
  if (!existing) {
    db.createUser({
      telegramId: from.id,
      username: from.username || null,
      firstName: from.first_name || 'Foydalanuvchi',
      invitedBy: invitedBy,
    });

    // Process referral for the person who invited this user
    if (invitedBy && invitedBy !== from.id) {
      const didAdd = await processPendingReferral(ctx, invitedBy, from);
      if (didAdd) {
        await checkAndIssueReward(ctx, { telegram_id: invitedBy });
        // Refresh inviter's dashboard
        const inviter = db.getUser(invitedBy);
        if (inviter?.dashboard_message_id) {
          const inviterReferrals = db.getReferrals(invitedBy);
          const freshInviter = db.getUser(invitedBy);
          const updatedText = buildDashboardText(freshInviter, inviterReferrals);
          const inviterLink = getReferralLink(invitedBy);
          const inviterKeyboard = dashboardKeyboard(inviterLink);
          await ctx.telegram.editMessageText(
            invitedBy,
            inviter.dashboard_message_id,
            null,
            updatedText,
            { parse_mode: 'HTML', ...inviterKeyboard }
          ).catch(() => {});
        }
      }
    }
  }

  await sendOrUpdateDashboard(ctx, db.getUser(from.id));
}

module.exports = { handleStart, sendOrUpdateDashboard };
