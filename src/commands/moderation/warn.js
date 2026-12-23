const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

const Warning = require("../../models/Warning");
const getModerationError = require("../../utils/getModerationError");

module.exports = {
  name: "warn",
  description: "Warns a member.",
  options: [
    {
      name: "target-user",
      description: "The user you want to warn.",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "reason",
      description: "The reason for the warning.",
      type: ApplicationCommandOptionType.String,
      maxLength: 300,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ModerateMembers],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;
    const reason = interaction.options.get("reason").value;

    await interaction.deferReply();

    const targetUser = await interaction.guild.members
      .fetch(targetUserId)
      .catch(() => null);

    // Cảnh cáo chỉ lưu vào database nên không cần so sánh role của bot
    const moderationError = getModerationError(interaction, targetUser, "warn", {
      checkBotRole: false,
    });
    if (moderationError) {
      await interaction.editReply(moderationError);
      return;
    }

    if (targetUser.user.bot) {
      await interaction.editReply("You can't warn a bot.");
      return;
    }

    const query = { guildId: interaction.guild.id, userId: targetUserId };

    await Warning.create({
      ...query,
      moderatorId: interaction.member.id,
      reason,
    });
    const total = await Warning.countDocuments(query);

    await interaction.editReply(
      `${targetUser} was warned (total warnings: ${total})\nReason: ${reason}`
    );
  },
};
