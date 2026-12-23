const {
  ApplicationCommandOptionType,
  MessageFlags,
  PermissionFlagsBits,
} = require("discord.js");

module.exports = {
  name: "clear",
  description: "Deletes recent messages in this channel.",
  options: [
    {
      name: "amount",
      description: "How many messages to delete (1-100).",
      type: ApplicationCommandOptionType.Integer,
      minValue: 1,
      maxValue: 100,
      required: true,
    },
    {
      name: "user",
      description: "Only delete messages from this user (searches the last 100).",
      type: ApplicationCommandOptionType.User,
    },
  ],
  permissionsRequired: [PermissionFlagsBits.ManageMessages],
  botPermissions: [
    PermissionFlagsBits.ManageMessages,
    PermissionFlagsBits.ReadMessageHistory,
  ],

  callback: async (client, interaction) => {
    const amount = interaction.options.get("amount").value;
    const userId = interaction.options.get("user")?.value;

    // Trả lời ẩn để tin nhắn của bot không bị tính vào số tin nhắn cần xóa
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    // Quyền trong từng kênh có thể khác quyền chung của server
    if (
      !interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)
    ) {
      await interaction.editReply("You can't manage messages in this channel.");
      return;
    }

    let messages = await interaction.channel.messages.fetch({
      limit: userId ? 100 : amount,
    });

    if (userId) {
      messages = messages.filter((message) => message.author.id === userId);
    }

    // true: bỏ qua tin nhắn cũ hơn 14 ngày, vì Discord không cho xóa hàng loạt những tin nhắn đó
    const deleted = await interaction.channel.bulkDelete(
      messages.first(amount),
      true
    );

    await interaction.editReply(
      `Deleted ${deleted.size} message(s). Messages older than 14 days can't be deleted.`
    );
  },
};
