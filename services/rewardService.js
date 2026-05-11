const config = require('../config');
const db = require('../database/db');

async function checkAndIssueReward(ctx, user) {
  const freshUser = db.getUser(user.telegram_id);
  if (!freshUser) return;

  const available = Math.floor(freshUser.referrals_count / config.REFERRALS_PER_REWARD);
  const claimed = freshUser.rewards_claimed;

  if (available <= claimed) return;

  try {
    const expireDate = Math.floor(Date.now() / 1000) + 86400 * 7; // 7 days
    const result = await ctx.telegram.createChatInviteLink(config.REWARD_CHANNEL_ID, {
      member_limit: 1,
      expire_date: expireDate,
      name: `Reward-${freshUser.telegram_id}-${available}`,
    });

    const inviteLink = result.invite_link;
    db.addReward(freshUser.telegram_id, inviteLink, available);

    await ctx.telegram.sendMessage(
      freshUser.telegram_id,
      `🏆 <b>Tabriklaymiz!</b>\n\n` +
      `Siz ${available * config.REFERRALS_PER_REWARD} ta odam taklif qildingiz!\n\n` +
      `🔗 <b>Bir martalik havolangiz:</b>\n<code>${inviteLink}</code>\n\n` +
      `📢 Keyingi reward uchun yana ${config.REFERRALS_PER_REWARD} ta odam taklif qiling.`,
      { parse_mode: 'HTML' }
    );
  } catch (err) {
    console.error('Reward error:', err.message);
  }
}

module.exports = { checkAndIssueReward };
