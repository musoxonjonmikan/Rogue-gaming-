require('dotenv').config();

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  ADMIN_ID: parseInt(process.env.ADMIN_ID, 10),
  CHANNEL_1: process.env.CHANNEL_1 || '@roguegamingg',
  CHANNEL_2: process.env.CHANNEL_2 || '@roguekonkurs',
  REWARD_CHANNEL_ID: process.env.REWARD_CHANNEL_ID || '-1003938586332',
  BOT_USERNAME: process.env.BOT_USERNAME || 'roguegamingbot',
  REFERRALS_PER_REWARD: 5,
};
