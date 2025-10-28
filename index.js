require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { createClient } = require('@supabase/supabase-js');

// Initialize Discord client with necessary intents
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Configuration: Set the channel name where bot commands are allowed
const COMMAND_CHANNEL_NAME = process.env.COMMAND_CHANNEL_NAME || 'nickname';

// Bot ready event
client.once('ready', () => {
  console.log(`✅ Bot is online as ${client.user.tag}`);
  console.log(`📊 Serving ${client.guilds.cache.size} server(s)`);
  console.log(`📌 Commands restricted to channel: #${COMMAND_CHANNEL_NAME}`);
});

// Message handler for commands
client.on('messageCreate', async (message) => {
  // Ignore messages from bots
  if (message.author.bot) return;

  // Check if message is in the designated channel (checks by channel name)
  if (message.channel.name !== COMMAND_CHANNEL_NAME) {
    return;
  }

  // Ignore messages that don't start with !
  if (!message.content.startsWith('!')) return;

  // Parse command and arguments
  const args = message.content.slice(1).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // !nickname command - Change user's nickname
  if (command === 'nickname') {
    await handleNicknameCommand(message, args);
  }

  // !nickhistory command - Display user's nickname history
  if (command === 'nickhistory') {
    await handleNickHistoryCommand(message);
  }
});

/**
 * Handle !nickname command
 * Allows users to change their own nickname and saves it to Supabase
 */
async function handleNicknameCommand(message, args) {
  try {
    // Check if nickname was provided
    if (args.length === 0) {
      return message.reply('❌ Please provide a nickname! Usage: `!nickname YourNewNickname`');
    }

    // Join all arguments to support multi-word nicknames
    const newNickname = args.join(' ');

    // Validate nickname length (Discord limit is 32 characters)
    if (newNickname.length > 32) {
      return message.reply('❌ Nickname is too long! Maximum length is 32 characters.');
    }

    // Check if bot has permission to manage nicknames
    const botMember = message.guild.members.cache.get(client.user.id);
    if (!botMember.permissions.has(PermissionFlagsBits.ManageNicknames)) {
      return message.reply('❌ I don\'t have permission to manage nicknames in this server!');
    }

    // Get the member who sent the message
    const member = message.member;

    // Check if the user's role hierarchy allows nickname change
    if (member.roles.highest.position >= botMember.roles.highest.position) {
      return message.reply('❌ I cannot change your nickname because your role is higher than or equal to mine!');
    }

    // Attempt to change the nickname
    await member.setNickname(newNickname);

    // Save to Supabase
    const { error } = await supabase
      .from('nick_history')
      .insert([
        {
          user_id: message.author.id,
          guild_id: message.guild.id,
          nickname: newNickname,
          timestamp: new Date().toISOString()
        }
      ]);

    if (error) {
      console.error('Supabase insert error:', error);
      return message.reply(`✅ Nickname changed to **${newNickname}**, but failed to save to history: ${error.message}`);
    }

    // Success message
    message.reply(`✅ Your nickname has been changed to **${newNickname}** and saved to history!`);

  } catch (error) {
    console.error('Error in handleNicknameCommand:', error);
    
    // Handle specific Discord API errors
    if (error.code === 50013) {
      return message.reply('❌ I don\'t have permission to change your nickname!');
    }
    
    message.reply(`❌ An error occurred while changing your nickname: ${error.message}`);
  }
}

/**
 * Handle !nickhistory command
 * Fetches and displays the user's recent nickname history from Supabase
 */
async function handleNickHistoryCommand(message) {
  try {
    // Fetch the last 5 nicknames for this user in this guild
    const { data, error } = await supabase
      .from('nick_history')
      .select('nickname, timestamp')
      .eq('user_id', message.author.id)
      .eq('guild_id', message.guild.id)
      .order('timestamp', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Supabase fetch error:', error);
      return message.reply(`❌ Failed to fetch nickname history: ${error.message}`);
    }

    // Check if user has any history
    if (!data || data.length === 0) {
      return message.reply('📝 You don\'t have any nickname history yet! Use `!nickname YourNickname` to set one.');
    }

    // Create an embed to display the history
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('📜 Your Nickname History')
      .setDescription(`Recent nicknames for ${message.author.username}`)
      .setFooter({ text: `Requested by ${message.author.tag}` })
      .setTimestamp();

    // Add each nickname as a field
    data.forEach((entry, index) => {
      const date = new Date(entry.timestamp);
      const formattedDate = date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      embed.addFields({
        name: `${index + 1}. ${entry.nickname}`,
        value: `🕒 ${formattedDate}`,
        inline: false
      });
    });

    message.reply({ embeds: [embed] });

  } catch (error) {
    console.error('Error in handleNickHistoryCommand:', error);
    message.reply(`❌ An error occurred while fetching your nickname history: ${error.message}`);
  }
}

// Error handling for uncaught errors
client.on('error', (error) => {
  console.error('Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error('❌ Failed to login to Discord:', error);
  console.error('Please check your DISCORD_TOKEN in the .env file');
  process.exit(1);
});
