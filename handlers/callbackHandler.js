const db = require('../database/db');
const { checkSubscription } = require('../middlewares/subscription');
const { subscriptionKeyboard, dashboardKeyboard } = require('../keyboards');
const { getReferralLink, buildDashboardText, processPendingReferral } = require('../services/referralService');
const { checkAndIssueReward } = require('../services/rewardService');

async function handleCheckSubscription(ctx) {
  await ctx.answerCbQuery();
  const from = ctx.from;
  const subscribed = await checkSubscription(ctx);

  if (!subscribed) {
    await ctx.answerCbQuery('❌ Hali a\'zo bo\'lmadingiz! Ikkala kanalga ham kiring.', { show_alert: true });
    return;
  }

  // User is now subscribed — register and process referral
  let user = db.getUser(from.id);
  const isNew = !user;

  if (isNew) {
    db.createUser({
      telegramId: from.id,
      username: from.username || null,
      firstName: from.first_name || 'Foydalanuvchi',
      invitedBy: null,
    });
    user = db.getUser(from.id);
  }

  // Check if user has an invited_by stored (from /start)
  const invitedBy = user?.invited_by;
  if (isNew && invitedBy && invitedBy !== from.id) {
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

  // Show dashboard
  const freshUser = db.getUser(from.id);
  const referrals = db.getReferrals(from.id);
  const link = getReferralLink(from.id);
  const text = buildDashboardText(freshUser, referrals);
  const keyboard = dashboardKeyboard(link);

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
    const sent = ctx.callbackQuery.message;
    if (sent) {
      db.updateUser(from.id, { dashboard_message_id: sent.message_id });
    }
  } catch {
    const sent = await ctx.reply(text, { parse_mode: 'HTML', ...keyboard });
    db.updateUser(from.id, { dashboard_message_id: sent.message_id });
  }
}

async function handleRefreshDashboard(ctx) {
  await ctx.answerCbQuery('🔄 Yangilandi!');
  const from = ctx.from;
  const user = db.getUser(from.id);
  if (!user) return;

  const referrals = db.getReferrals(from.id);
  const link = getReferralLink(from.id);
  const text = buildDashboardText(user, referrals);
  const keyboard = dashboardKeyboard(link);

  await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard }).catch(() => {});
}

module.exports = { handleCheckSubscription, handleRefreshDashboard };
