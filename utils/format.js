/**
 * Returns display name: @username or first_name
 */
function displayName(user) {
  if (user.username) return `@${user.username}`;
  return user.first_name || 'Foydalanuvchi';
}

/**
 * Escape MarkdownV2 special chars
 */
function escMd(text) {
  return String(text).replace(/([_*[\]()~`>#+\-=|{}.!\\])/g, '\\$1');
}

module.exports = { displayName, escMd };
