const {
  Client,
  Interaction,
  ApplicationCommandOptionType,
  PermissionFlagsBits,
} = require("discord.js");

const ms = require("ms");

const MIN_DURATION = 5 * 1000; // 5 giây
const MAX_DURATION = 28 * 24 * 60 * 60 * 1000; // 28 ngày (giới hạn của Discord)

const getModerationError = require("../../utils/getModerationError");

module.exports = {
  /**
   *
   * @param {Client} client
   * @param {Interaction} interaction
   */

  callback: async (client, interaction) => {
    const mentionable = interaction.options.get("target-user").value;
    const duration = interaction.options.get("duration").value;
    const reason =
      interaction.options.get("reason")?.value || "No reason provided";

    await interaction.deferReply();

    const targetUser = await interaction.guild.members
      .fetch(mentionable)
      .catch(() => null); // fetch() báo lỗi nếu không tìm thấy, nên chuyển thành null

    const moderationError = getModerationError(interaction, targetUser, "timeout");
    if (moderationError) {
      await interaction.editReply(moderationError);
      return;
    }

    if (targetUser.user.bot) {
      await interaction.editReply("You can't timeout a bot.");
      return;
    }

    // ms() trả về undefined nếu không hiểu chuỗi, và báo lỗi nếu chuỗi dài hơn 100 ký tự
    const msDuration = duration.length <= 100 ? ms(duration) : undefined;

    if (msDuration === undefined) {
      await interaction.editReply("Please provide a valid timeout duration.");
      return;
    }

    if (msDuration < MIN_DURATION || msDuration > MAX_DURATION) {
      await interaction.editReply(
        "Timeout duration cannot be less than 5 seconds or greater than 28 days."
      );
      return;
    }

    // Timeout the user
    try {
      const { default: prettyMS } = await import("pretty-ms");

      if (targetUser.isCommunicationDisabled()) {
        await targetUser.timeout(msDuration, reason);
        await interaction.editReply(
          `${targetUser} has been updated to ${prettyMS(msDuration, {
            verbose: true,
          })}.\nReason: ${reason}`
        );
        return;
      }

      await targetUser.timeout(msDuration, reason);
      await interaction.editReply(
        `${targetUser} was timed out for ${prettyMS(msDuration, {
          verbose: true,
        })}.\nReason: ${reason}`
      );
    } catch (error) {
      console.log(`There was an error when timing out: ${error}`);
      await interaction.editReply("Something went wrong. Please try again later.");
    }
  },

  name: "timeout",
  description: "Timeout a user",
  options: [
    {
      name: "target-user",
      description: "The user you want to timeout",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "duration",
      description: "The duration (30m, 1h, 1 day).",
      type: ApplicationCommandOptionType.String,
      required: true,
    },
    {
      name: "reason",
      description: "The reason for the timeout",
      type: ApplicationCommandOptionType.String,
      required: false,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
};
