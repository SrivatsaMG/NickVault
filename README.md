# Discord Nickname Bot with Supabase History

A Discord bot built with Node.js and discord.js v14 that allows users to change their own nicknames and tracks the history in Supabase.

## Features

- **!nickname** - Change your own nickname in the server
- **!nickhistory** - View your recent nickname changes (last 5)
- Channel restriction support (optional)
- Complete error handling
- Persistent history storage in Supabase

## Prerequisites

Before you begin, you'll need:

1. **Node.js** (v16.9.0 or higher)
2. **Discord Bot Token** from the Discord Developer Portal
3. **Supabase Account** and project

## Setup Instructions

### 1. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section in the left sidebar
4. Click "Add Bot"
5. Under "Privileged Gateway Intents", enable:
   - **Message Content Intent** (required for reading message content)
   - **Server Members Intent** (required for managing nicknames)
6. Click "Reset Token" and copy your bot token (keep this secret!)
7. Go to "OAuth2" > "URL Generator"
8. Select scopes: `bot`
9. Select bot permissions:
   - `Send Messages`
   - `Manage Nicknames`
   - `Read Message History`
10. Copy the generated URL and open it in your browser to invite the bot to your server

### 2. Set Up Supabase

1. Go to [Supabase](https://supabase.com) and create a free account
2. Create a new project
3. Once your project is ready, go to the SQL Editor
4. Run this SQL query to create the `nick_history` table:

```sql
CREATE TABLE nick_history (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  nickname TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create an index for faster queries
CREATE INDEX idx_nick_history_user_guild ON nick_history(user_id, guild_id, timestamp DESC);
```

5. Go to "Settings" > "API" in your Supabase dashboard
6. Copy your:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (the `anon` `public` key)

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your values:
   ```env
   DISCORD_TOKEN=your_discord_bot_token_here
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_KEY=your_supabase_anon_key_here
   COMMAND_CHANNEL_NAME=nickname
   ```

3. **Create a channel named `#nickname` in your Discord server**:
   - The bot will ONLY respond to commands in a channel with this exact name
   - Default channel name is "nickname" (you can change it in `.env`)
   - Make sure the bot has permission to read and send messages in this channel

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Bot

```bash
node index.js
```

You should see:
```
✅ Bot is online as YourBotName#1234
📊 Serving 1 server(s)
📌 Commands restricted to channel ID: 123456789012345678
```

## Usage

### Change Your Nickname

```
!nickname CoolNewName
```

The bot will:
- Change your server nickname to "CoolNewName"
- Save it to the Supabase database with timestamp
- Confirm the change

### View Your Nickname History

```
!nickhistory
```

The bot will display your last 5 nicknames in a nicely formatted embed showing:
- Each nickname
- When it was set

## Error Handling

The bot handles various errors gracefully:

- **Missing nickname**: Reminds you to provide a nickname
- **Nickname too long**: Discord limit is 32 characters
- **Missing permissions**: Bot needs "Manage Nicknames" permission
- **Role hierarchy**: Bot can't change nicknames of users with equal/higher roles
- **Supabase errors**: Shows helpful error messages if database operations fail
- **Channel restrictions**: Only responds in the designated channel (if configured)

## Troubleshooting

### Bot doesn't respond to commands

1. Make sure you enabled **Message Content Intent** in Discord Developer Portal
2. Check that the bot has permission to read messages in the channel
3. Verify you're using the bot in a channel named exactly as specified in `COMMAND_CHANNEL_NAME` (default is #nickname)

### "I don't have permission to manage nicknames"

1. Make sure the bot role has "Manage Nicknames" permission
2. The bot's role must be higher than the user's highest role
3. The bot cannot change the server owner's nickname

### Supabase errors

1. Verify your `SUPABASE_URL` and `SUPABASE_KEY` are correct
2. Make sure you created the `nick_history` table with the SQL query above
3. Check that Row Level Security (RLS) is disabled on the table, or add appropriate policies

### "Failed to login to Discord"

1. Check that your `DISCORD_TOKEN` is correct
2. Make sure you copied the token correctly without extra spaces
3. Try resetting the token in Discord Developer Portal

## Project Structure

```
.
├── index.js           # Main bot file with all commands and logic
├── package.json       # Node.js dependencies
├── .env              # Environment variables (not committed to git)
├── .env.example      # Example environment variables
└── README.md         # This file
```

## Technologies Used

- **discord.js v14** - Discord bot library
- **@supabase/supabase-js** - Supabase client library
- **dotenv** - Environment variable management

## Security Notes

- Never share your `.env` file or commit it to git
- Keep your Discord bot token secret
- Keep your Supabase keys secret
- The `.env` file is already in `.gitignore`

## License

ISC

## Support

If you encounter any issues, please check:
1. All environment variables are set correctly
2. Bot has proper permissions in Discord
3. Supabase table is created correctly
4. Console logs for detailed error messages

---

Created with ❤️ using Node.js, discord.js v14, and Supabase
