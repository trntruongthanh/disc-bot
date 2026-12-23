const { EmbedBuilder, MessageFlags } = require("discord.js");
const getLocalCommands = require("../../utils/getLocalCommands");
const { devs, testServer } = require("../../../config.json");

module.exports = {
  name: "help",
  description: "Shows the commands you can use.",

  callback: async (client, interaction) => {
    // Chỉ liệt kê những lệnh mà người gọi thực sự dùng được (cùng điều kiện với handleCommands.js).
    const commands = getLocalCommands().filter(
      (cmd) =>
        !cmd.deleted &&
        (!cmd.devOnly || devs.includes(interaction.user.id)) &&
        (!cmd.testOnly || interaction.guildId === testServer) &&
        (cmd.permissionsRequired || []).every((permission) =>
          interaction.memberPermissions?.has(permission)
        )
    );

    // Tham số bắt buộc hiển thị dạng <tên>, tùy chọn hiển thị dạng [tên].
    const lines = commands.map((cmd) => {
      const options = (cmd.options || [])
        .map((opt) => (opt.required ? ` <${opt.name}>` : ` [${opt.name}]`))
        .join("");

      return `\`/${cmd.name}${options}\` - ${cmd.description}`;
    });

    const embed = new EmbedBuilder()
      .setTitle("Commands")
      .setDescription(lines.join("\n"))
      .setColor("Random")
      .setFooter({ text: "<required> [optional]" });

    await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral,
    });
  },
};
