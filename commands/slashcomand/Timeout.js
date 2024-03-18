const { SlashCommandBuilder } = require('discord.js');
const { getPremission, getPriority } = require('../../getprem.js');

const ComandName = 'timeout';
const OptionOneName = 'username';
const OptionTwoName = 'time';

module.exports = {
	data: new SlashCommandBuilder()
		.setName(ComandName)
		.setDescription('Отправить пользователя подумать о своём поведении')
		.addMentionableOption(Option =>
			Option.setName(OptionOneName)
				.setDescription('Пользователь, который получит timeout')
				.setRequired(true))
		.addIntegerOption(Option =>
			Option.setName(OptionTwoName)
				.setDescription('Время до окончания статуса timeout. мин.')
				.setRequired(true)),
	async execute(interaction) {
		// Проверка наличия у пользователя прав на использование команды
		if (!getPremission(interaction.member).includes(ComandName)) {
			await interaction.reply({ content: '[WARN] У вас недостаточно прав, для использования этой команды.', ephemeral: true });
			return;
		}

		// Проверка аргументов
		const target = interaction.options.getMentionable(OptionOneName);
		const time = interaction.options.getInteger(OptionTwoName);

		// Проверка ранга пользователя
		if (getPriority(interaction.member) <= getPriority(target)) {
			await interaction.reply({ content: '[WARN] У вас слишком низкая роль.', ephemeral: true });
			return;
		}

		if (target == interaction.member) {
			await interaction.reply({ content: '[WARN] Это так не работает!.', ephemeral: true });
			return;
		}

		// Исполнение команды
		await target.timeout(time * 1000 * 60);
		await interaction.reply(`${interaction.member} отправляет ${target} подумать о своём поведении на ${time} минут.`);
	},
};
