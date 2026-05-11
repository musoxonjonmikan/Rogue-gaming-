const db = require('../database/db');
const { displayName } = require('../utils/format');
const config = require('../config');

function getReferralLink(userId) {
  return `https://t.me/${config.BOT_USERNAME}?start=${userId}`;
}

function buildDashboardText(user, referrals) {
  const link = getReferralLink(user.telegram_id);
  const count = user.referrals_count || 0;
  const nextMilestone = config.REFERRALS_PER_REWARD;
  const progress = count % config.REFERRALS_PER_REWARD;
  const totalRewards = user.rewards_claimed || 0;

  let text = `🏆 <b>Rogue Gaming Konkurs</b>\n\n`;
  text += `Do'stlaringizni taklif qiling va sovrin yutib oling!\n\n`;

  if (referrals.length > 0) {
    text += `👥 <b>Taklif qilinganlar:</b>\n`;
    referrals.slice(0, 20).forEach(r => {
      text += `• ${r.invited_name}\n`;
    });
    text += '\n';
  } else {
    text += `👥 <b>Takliflar:</b> 0/${nextMilestone}\n\n`;
  }

  if (count > 0) {
    text += `📈 <b>Progress:</b> ${progress === 0 && count > 0 ? nextMilestone : progress}/${nextMilestone}\n`;
    text += `🏅 <b>Jami sovrinlar:</b> ${totalRewards}\n\n`;
  }

  text += `🔗 <b>Sizning havolangiz:</b>\n<code>${link}</code>`;
  return text;
}

async function processPendingReferral(ctx, inviterId, invitedUser) {
  const invitedId = invitedUser.id;

  // Validate
  if (inviterId === invitedId) return; // self-referral
  if (invitedUser.is_bot) return;
  if (db.referralExists(invitedId)) return;

  const inviter = db.getUser(inviterId);
  if (!inviter) return;

  const name = invitedUser.username
    ? `@${invitedUser.username}`
    : invitedUser.first_name || 'Foydalanuvchi';

  db.addReferral(inviterId, invitedId, name);
  return true;
}

module.exports = { getReferralLink, buildDashboardText, processPendingReferral };
