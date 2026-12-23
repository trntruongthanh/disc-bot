const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

const Warning = require("../../models/Warning");
const getModerationError = require("../../utils/getModerationError");

module.exports = {
  name: "clear-warnings",
  description: "Removes all warnings from a member.",
  options: [
    {
      name: "target-user",
      description: "The user whose warnings you want to remove.",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ModerateMembers],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;

    await interaction.deferReply();

    const targetUser = await interaction.guild.members
      .fetch(targetUserId)
      .catch(() => null);

    // Người đã rời server vẫn xóa cảnh cáo được. Nếu còn trong server thì
    // kiểm tra role, để mod không tự xóa cảnh cáo của chính mình.
    if (targetUser) {
      const moderationError = getModerationError(
        interaction,
        targetUser,
        "clear the warnings of",
        { checkBotRole: false }
      );
      if (moderationError) {
        await interaction.editReply(moderationError);
        return;
      }
    }

    const { deletedCount } = await Warning.deleteMany({
      guildId: interaction.guild.id,
      userId: targetUserId,
    });

    await interaction.editReply(
      `Removed ${deletedCount} warning(s) from <@${targetUserId}>.`
    );
  },
};
