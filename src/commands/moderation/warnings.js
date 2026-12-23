const {
  ApplicationCommandOptionType,
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
} = require("discord.js");

const Warning = require("../../models/Warning");

const LIMIT = 10;

module.exports = {
  name: "warnings",
  description: "Shows a member's warnings.",
  options: [
    {
      name: "target-user",
      description: "The user whose warnings you want to see.",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ModerateMembers],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const query = { guildId: interaction.guild.id, userId: targetUserId };
    const total = await Warning.countDocuments(query);

    if (!total) {
      await interaction.editReply(`<@${targetUserId}> has no warnings.`);
      return;
    }

    const warnings = await Warning.find(query)
      .sort({ createdAt: -1 })
      .limit(LIMIT);

    // <t:giây:d> là định dạng thời gian của Discord, tự hiển thị theo múi giờ của người xem
    const lines = warnings.map(
      (warning) =>
        `<t:${Math.floor(warning.createdAt.getTime() / 1000)}:d> by <@${
          warning.moderatorId
        }>: ${warning.reason}`
    );

    const embed = new EmbedBuilder()
      .setTitle(`Warnings: ${total}`)
      .setDescription(`<@${targetUserId}>\n\n${lines.join("\n")}`)
      .setColor("Orange");

    if (total > LIMIT) {
      embed.setFooter({ text: `Showing the latest ${LIMIT}` });
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
