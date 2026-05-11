# 🎮 Rogue Gaming Referral Bot

Telegram referral contest bot — **@roguegamingbot**

## 📦 Stack
- Node.js 20+
- Telegraf 4.x
- better-sqlite3 (WAL mode, fast & lightweight)
- dotenv

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone <your-repo>
cd roguegamingbot
npm install
```

### 2. Configure `.env`
```
BOT_TOKEN=your_bot_token_from_BotFather
ADMIN_ID=5523761749
CHANNEL_1=@roguegamingg
CHANNEL_2=@roguekonkurs
REWARD_CHANNEL_ID=-1003938586332
BOT_USERNAME=roguegamingbot
```

### 3. Run
```bash
npm start
```

---

## ⚙️ Render Deployment

1. Push to GitHub
2. New Render **Background Worker**
3. Build: `npm install`
4. Start: `npm start`
5. Add environment variables from `.env`
6. Add a **Disk** (1GB) mounted at `/data` for the SQLite database
7. Update `DB_PATH` in `database/db.js` to `/data/data.db` for persistent storage on Render

---

## 🛡️ Admin Commands

| Command | Description |
|---|---|
| `/panel` | Admin panel overview |
| `/stats` | Quick stats |
| `/insights` | Detailed analytics |
| `/users` | Last 50 users |
| `/top` | Top 10 referrers |
| `/broadcast <text>` | Message all users |

---

## 📁 Structure

```
roguegamingbot/
├── bot.js                  # Entry point
├── .env                    # Config (never commit!)
├── render.yaml             # Render deployment config
├── config/index.js         # Centralized config
├── database/
│   ├── db.js               # All DB operations
│   └── schema.sql          # SQLite schema
├── handlers/
│   ├── startHandler.js     # /start logic
│   └── callbackHandler.js  # Inline button logic
├── commands/
│   └── admin.js            # Admin commands
├── middlewares/
│   ├── auth.js             # Admin guard
│   └── subscription.js     # Channel subscription check
├── services/
│   ├── referralService.js  # Referral logic
│   └── rewardService.js    # Reward generation
├── keyboards/index.js      # Inline keyboards
└── utils/format.js         # Text helpers
```

---

## 🔐 Security Features
- Anti self-referral
- Anti duplicate referral
- Bot filter
- Mandatory subscription before use
- Reward abuse prevention (floor-based claim check)
