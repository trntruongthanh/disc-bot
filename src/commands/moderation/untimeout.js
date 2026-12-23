const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

const getModerationError = require("../../utils/getModerationError");

module.exports = {
  name: "untimeout",
  description: "Removes a member's timeout.",
  options: [
    {
      name: "target-user",
      description: "The user whose timeout you want to remove.",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;

    await interaction.deferReply();

    const targetUser = await interaction.guild.members
      .fetch(targetUserId)
      .catch(() => null);

    const moderationError = getModerationError(
      interaction,
      targetUser,
      "untimeout"
    );
    if (moderationError) {
      await interaction.editReply(moderationError);
      return;
    }

    if (!targetUser.isCommunicationDisabled()) {
      await interaction.editReply("That user isn't timed out.");
      return;
    }

    await targetUser.timeout(null); // null = gỡ timeout
    await interaction.editReply(`${targetUser}'s timeout was removed.`);
  },
};
