const {
    Client,
    GatewayIntentBits,
    SlashCommandBuilder,
    REST,
    Routes,
    EmbedBuilder
} = require('discord.js');

const noblox = require('noblox.js');

const TOKEN = 'TOKEN_DISCORD';
const CLIENT_ID = '1502284321975963719';

const ROBLOX_COOKIE = 'COOKIE_ROBLOX';

const GROUPS = [
    { name: 'Miaw Studio', id: 955305031 },
    { name: 'Koyss Studio', id: 947745734 },
    { name: 'DISCOUNT%', id: 930293837 },
];

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

async function start() {

    await noblox.setCookie(ROBLOX_COOKIE);

    console.log('Login Roblox berhasil');

    const commands = [

        new SlashCommandBuilder()
            .setName('stock')
            .setDescription('Lihat stock Robux'),

        new SlashCommandBuilder()
            .setName('pending')
            .setDescription('Lihat pending Robux')

    ].map(cmd => cmd.toJSON());

    const rest = new REST({ version: '10' })
        .setToken(TOKEN);

    await rest.put(
        Routes.applicationCommands(CLIENT_ID),
        { body: commands }
    );

    console.log('Slash command ready');
}

client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand()) return;

    // STOCK COMMAND
    if (interaction.commandName === 'stock') {

        await interaction.deferReply();

        let result = '';

        for (const group of GROUPS) {

            try {

                const funds = await noblox.getGroupFunds(group.id);

                const emoji =
                    funds > 0 ? '🟢' : '🔴';

                result += `${emoji} ${group.name} → ${funds.toLocaleString()} Robux\n`;

            } catch {

                result += `🔴 ${group.name} → Error\n`;
            }
        }

        const embed = new EmbedBuilder()
            .setTitle('💸 LIVE ROBUX STOCK')
            .setDescription(result)
            .setColor('Green')
            .setFooter({
                text: 'Auto synced from Roblox'
            });

        await interaction.editReply({
            embeds: [embed]
        });
    }

    // PENDING COMMAND
    if (interaction.commandName === 'pending') {

        await interaction.deferReply();

        let result = '';

        for (const group of GROUPS) {

            try {

                const revenue =
                    await noblox.getGroupRevenueSummary(group.id);

                const pending =
                    revenue.pendingRobux || 0;

                const emoji =
                    pending > 0 ? '🟡' : '🟢';

                result += `${emoji} ${group.name} → ${pending.toLocaleString()} Pending\n`;

            } catch {

                result += `🔴 ${group.name} → Error\n`;
            }
        }

        const embed = new EmbedBuilder()
            .setTitle('🕒 PENDING ROBUX')
            .setDescription(result)
            .setColor('Yellow')
            .setFooter({
                text: 'Pending group funds'
            });

        await interaction.editReply({
            embeds: [embed]
        });
    }
});

client.once('clientReady', () => {
    console.log(`Login sebagai ${client.user.tag}`);
});

start();

client.login(TOKEN);