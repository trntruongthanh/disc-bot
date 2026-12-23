const { ApplicationCommandOptionType, EmbedBuilder } = require("discord.js");

const Level = require("../../models/Level");
const User = require("../../models/User");

const LIMIT = 10;

module.exports = {
  name: "leaderboard",
  description: "Shows the top members of this server.",
  options: [
    {
      name: "type",
      description: "What to rank by (default: level).",
      type: ApplicationCommandOptionType.String,
      choices: [
        { name: "level", value: "level" },
        { name: "balance", value: "balance" },
      ],
    },
  ],

  callback: async (client, interaction) => {
    const type = interaction.options.get("type")?.value || "level";

    await interaction.deferReply();

    // Để MongoDB tự sắp xếp và chỉ lấy 10 người đầu, thay vì tải toàn bộ dữ liệu về.
    const query = { guildId: interaction.guild.id };
    const entries =
      type === "balance"
        ? await User.find(query).sort({ balance: -1 }).limit(LIMIT)
        : await Level.find(query).sort({ level: -1, xp: -1 }).limit(LIMIT);

    if (!entries.length) {
      await interaction.editReply("Nobody is on the leaderboard yet.");
      return;
    }

    const lines = entries.map((entry, index) => {
      const score =
        type === "balance"
          ? `**${entry.balance}** coins`
          : `level **${entry.level}** (${entry.xp} XP)`;

      return `**${index + 1}.** <@${entry.userId}> - ${score}`;
    });

    const embed = new EmbedBuilder()
      .setTitle(type === "balance" ? "Richest members" : "Top levels")
      .setDescription(lines.join("\n"))
      .setColor("Gold");

    await interaction.editReply({ embeds: [embed] });
  },
};
