const { SlashCommandBuilder } = require('discord.js');
const { getPremission } = require('../../getprem.js');

const ComandName = 'warning';
const OptionOneName = 'username';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Объявить пользователю предупреждение')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, которому вы хотите выдать предупреждение')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);
		var warnrole = interaction.member.guild.roles.cache.find(role => role.name === "Предупреждение");

		// Проверка ранга пользователя

		// Исполнение команды
		await interaction.reply(`Пользователь ${interaction.member} объявляет ${target} ${warnrole} за нарушения устава Великой Империи`);
	},
};
