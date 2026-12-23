const {
  ActionRowBuilder,
  ApplicationCommandOptionType,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
  PermissionFlagsBits,
} = require("discord.js");

const getRoleError = require("../../utils/getRoleError");

const MAX_ROLES = 5; // Một hàng nút của Discord chứa tối đa 5 nút

module.exports = {
  name: "role-panel",
  description: "Sends buttons that let members claim or remove roles.",
  options: [
    // Tạo các tùy chọn role-1 đến role-5, chỉ role-1 là bắt buộc
    ...Array.from({ length: MAX_ROLES }, (_, index) => ({
      name: `role-${index + 1}`,
      description: `Role number ${index + 1}.`,
      type: ApplicationCommandOptionType.Role,
      required: index === 0,
    })),
    {
      name: "message",
      description: "The text shown above the buttons.",
      type: ApplicationCommandOptionType.String,
      maxLength: 1000,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.Administrator],
  botPermissions: [PermissionFlagsBits.ManageRoles],

  callback: async (client, interaction) => {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    // Dùng Map để loại bỏ role bị chọn trùng (2 nút trùng customId sẽ bị Discord từ chối)
    const roles = new Map();
    for (let i = 1; i <= MAX_ROLES; i++) {
      const role = interaction.options.getRole(`role-${i}`);
      if (role) roles.set(role.id, role);
    }

    for (const role of roles.values()) {
      const roleError = getRoleError(interaction, role);
      if (roleError) {
        await interaction.editReply(`${role}: ${roleError}`);
        return;
      }
    }

    // customId là ID của role, phần xử lý khi bấm nút nằm trong src/index.js
    const row = new ActionRowBuilder().addComponents(
      [...roles.values()].map((role) =>
        new ButtonBuilder()
          .setCustomId(role.id)
          .setLabel(role.name.slice(0, 80))
          .setStyle(ButtonStyle.Primary)
      )
    );

    await interaction.channel.send({
      content:
        interaction.options.get("message")?.value ||
        "Claim or remove a role below.",
      components: [row],
    });

    await interaction.editReply("The role panel was sent.");
  },
};
