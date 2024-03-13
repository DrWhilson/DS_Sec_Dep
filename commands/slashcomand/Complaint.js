const { SlashCommandBuilder } = require('discord.js');
const getPremission = require('../../getprem.js');

ComandName = 'complaint'
OptionOneName = 'username'

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('File a complaint against a participant')
		.addUserOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('The user you wish to file a complaint against')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			console.log("[WARN] У пользователя недостаточно прав");
			interaction.reply({ content: '[WARN] У вас недостаточно прав, дял использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getUser(OptionOneName);
		if (!target) {
			interaction.reply({ content: '[WARN] Вы не указали пользователя', ephemeral: true });
			return;
		}

		// Проверка ранга пользователя
		if (target == interaction.user) {
			interaction.reply({ content: '[WARN] Зачем же подставлять себя?', ephemeral: true });
			return;
		}
		// Исполнение команды
		await interaction.reply(`Пользователь ${interaction.member} подал жалабу за несоблюдение устава Великой Империи ${target}`);
	},
};
