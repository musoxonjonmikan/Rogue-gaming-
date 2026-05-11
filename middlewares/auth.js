const config = require('../config');

function adminOnly(ctx, next) {
  if (ctx.from?.id !== config.ADMIN_ID) {
    return ctx.reply('⛔ Sizda bu buyruqni ishlatish huquqi yo\'q.');
  }
  return next();
}

module.exports = { adminOnly };
