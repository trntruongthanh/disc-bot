const {
  ApplicationCommandOptionType,
  PermissionFlagsBits,
  RESTJSONErrorCodes,
} = require("discord.js");

module.exports = {
  name: "unban",
  description: "Unbans a user from this server.",
  options: [
    {
      name: "target-user",
      description: "The user you want to unban (paste their user ID).",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "reason",
      description: "The reason you want to unban.",
      type: ApplicationCommandOptionType.String,
      maxLength: 300,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("target-user").value;
    const reason =
      interaction.options.get("reason")?.value || "No reason provided";

    await interaction.deferReply();

    try {
      await interaction.guild.bans.remove(targetUserId, reason);
    } catch (error) {
      if (error.code !== RESTJSONErrorCodes.UnknownBan) throw error;

      await interaction.editReply("That user isn't banned.");
      return;
    }

    await interaction.editReply(
      `User <@${targetUserId}> was unbanned\nReason: ${reason}`
    );
  },
};
