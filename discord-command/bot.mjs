import { Client, Events, GatewayIntentBits, SlashCommandBuilder } from 'discord.js';
import { format, search } from './lookup.mjs';

if (!process.env.DISCORD_TOKEN) {
  console.error('Set DISCORD_TOKEN to the token of your bot.');
  process.exit(1);
}

const command = new SlashCommandBuilder()
  .setName('gta')
  .setDescription('Look something up in GTA 6')
  .addStringOption((o) => o.setName('words').setDescription('For example: coupe').setRequired(true).setMaxLength(100));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once(Events.ClientReady, (c) => c.application.commands.set([command]));
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'gta') return;
  const words = interaction.options.getString('words', true);
  try {
    // Gives the bot 15 minutes to answer instead of 3 seconds.
    await interaction.deferReply();
    // Without allowedMentions people could use the bot to ping others.
    await interaction.editReply({ content: format(words, await search(words)), allowedMentions: { parse: [] } });
  } catch (error) {
    console.error(error);
    await interaction.editReply('The data did not load. Try again in a minute.').catch(() => {});
  }
});
await client.login(process.env.DISCORD_TOKEN);
