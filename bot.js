// Предворительные настройки
const Discord = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits } = require('discord.js');
const { ButtonBuilder, ButtonStyle, ActionRowBuilder, SlashCommandBuilder } = require('discord.js');

let config = require('./config.json');
const internal = require('node:stream');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers,
	]
});

let token = config.token;

client.commands = new Collection();

// Функции для обработки прав
class ImpRole {
	constructor(name, roleID, priority) {
		this.name = name;
		this.roleID = roleID;
		this.priority = priority;
	}

	getprimrssion() {
		switch (this.priority) {
			case 0: return ["complaint"];
			case 1: return ["complaint", "recommendation"];
			case 2: return ["complaint", "recommendation", "warning"];
			case 3: return ["complaint", "recommendation", "warning", "timeout"];
			case 4: return ["complaint", "recommendation", "warning", "timeout", "changename", "changerole"];
			case 5: return ["complaint", "recommendation", "warning", "timeout", "changename", "changerole", "ban", "unban"];
			default: break;
		}
	}
}

let RoleList = [];
RoleList.push(new ImpRole("Рядовой", "695300602111983676", 0));
RoleList.push(new ImpRole("Врач", "877471486607253564", 1));
RoleList.push(new ImpRole("Генерал", "690975157103099954", 2));
RoleList.push(new ImpRole("Капитан", "683658771146604554", 2));
RoleList.push(new ImpRole("Оффицер", "996799667083952188", 3));
RoleList.push(new ImpRole("ОПР", "1040957323377660005", 3));
RoleList.push(new ImpRole("Глава отдела СБ", "996800649847111740", 4));
RoleList.push(new ImpRole("Оберст", "680403803287322645", 4));
RoleList.push(new ImpRole("Глава СБ", "1079805220709736458", 5));
RoleList.push(new ImpRole("Маршал", "680402611953860692", 5));
RoleList.push(new ImpRole("Адмирал", "680403107913531402", 5));

function getUserPrimaryRole(member) {
	rolesID = member.roles.cache.map(role => role.id)

	const PrimaryRole = [];
	for (let obj1 of rolesID) {
		for (let obj2 of RoleList) {
			if (obj1 === obj2.roleID) {
				PrimaryRole.push(obj2);
				break;
			}
		}
	}
	return PrimaryRole[0];
}

function getPremission(member) {
	userrole = getUserPrimaryRole(member);
	return userrole.getprimrssion();
}

// Загрузка файлов команд
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	console.log(`[INFO] Загрузка файлов комманды`);
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		} else {
			console.log(`[WARN] Комманда в ${filePath} не имеет поля data или exexute`);
		}
	}
}

// Отклик на команды
client.on(Events.InteractionCreate, async interaction => {
	console.log(`[INFO] Полученна комманда ${interaction.commandName}`);
	if (interaction.isChatInputCommand()) { //Обработка команд чата
		console.log(`[INFO] Полученная команда - слэшкоманда`);
		const command = interaction.client.commands.get(interaction.commandName);

		console.log(`[INFO] Права пользователя - `, getPremission(interaction.member));

		if (!command) {
			console.error(`[WARN] Не найдена комманда ${interaction.commandName}`);
			return;
		}

		try {
			await command.execute(interaction);
		} catch (error) {
			console.error(error);
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({ content: '[WARN] Ошибка при выполнении команды', ephemeral: true });
			} else {
				await interaction.reply({ content: '[WARN] Ошибка при выполнении команды', ephemeral: true });
			}
		}
	} else if (interaction.isButton) { //Обработка команд кнопок
		console.log(`[INFO] Полученная команда - нажатие кнопки`);

		let roleId;
		if (interaction.customId === 'male') {
			roleId = '977255740358160445';
		} else if (interaction.customId === 'fmale') {
			roleId = '977255740358160445';
		}

		if (roleId) {
			const role = interaction.member.guild.roles.cache.get(roleId);
			if (role) {
				await interaction.member.roles.add(role);
			}
		}
	} else if (interaction.isStringSelectMenu()) { //Обработка команд меню выбора
		console.log(`[INFO] Полученная команда - выбор select меню`);
	}
});

// Присоеденение нового участника
client.on(Events.GuildMemberAdd, async member => {
	console.log(`[INFO] У нас новый Имперец - ${member.user.globalName}!`);

	const row = new ActionRowBuilder()
		.addComponents(
			new ButtonBuilder()
				.setCustomId('male')
				.setLabel('Милорд')
				.setStyle(ButtonStyle.Primary),
			new ButtonBuilder()
				.setCustomId('fmale')
				.setLabel('Миледи')
				.setStyle(ButtonStyle.Primary),
		);

	await member.guild.systemChannel.send({
		content: `Приветствуем в Großes Imperium, ${member.user}!\nОзнакомтесь с уставом Империи.\nПожалуйста, выберите как к вам обращаться:`,
		components: [row]
	});

	var role = member.guild.roles.cache.find(role => role.name === "Рядовой Империи");
	await member.roles.add(role);
	await member.setNickname(`Рядовой ${member.user.globalName}`);
});

// Запуск бота
client.login(token); // Авторизация бота
client.once(Events.ClientReady, c => { console.log("[INFO] " + client.user.username + " запустился"); });
