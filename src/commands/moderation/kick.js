const {
  Client,
  Interaction,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

const getModerationError = require("../../utils/getModerationError");

module.exports = {
  /**
   *
   * @param {Client} client
   * @param {Interaction} interaction
   */

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;
    const reason =
      interaction.options.get("reason")?.value || "No reason provided";

    await interaction.deferReply();

    const targetUser = await interaction.guild.members
      .fetch(targetUserId)
      .catch(() => null); // fetch() báo lỗi nếu không tìm thấy, nên chuyển thành null

    const moderationError = getModerationError(interaction, targetUser, "kick");
    if (moderationError) {
      await interaction.editReply(moderationError);
      return;
    }

    // Kick the targetUser
    try {
      await targetUser.kick(reason);
      await interaction.editReply(
        `User ${targetUser} was kicked\nReason: ${reason}`
      );
    } catch (error) {
      console.log(`There was an error when kicking: ${error}`);
      await interaction.editReply("Something went wrong. Please try again later.");
    }
  },

  name: "kick",
  description: "Kicks a member from this server.",
  //   devOnly: Boolean,
  //   testOnly: Boolean,
  options: [
    {
      name: "target-user",
      description: "The user you want to kick.",
      type: ApplicationCommandOptionType.User, // Chỉ cho phép chọn người dùng (Mentionable cho phép chọn cả role).
      required: true, // Người dùng bắt buộc phải cung cấp.
    },
    {
      name: "reason",
      description: "The reason you want to kick.",
      type: ApplicationCommandOptionType.String,
      required: false,
    },
  ],

  permissionsRequired: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
};
