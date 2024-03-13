const { SlashCommandBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('complaint')
		.setDescription('File a complaint against a participant'),
	async execute(interaction) {
		await interaction.reply('Pong');
	},
};
