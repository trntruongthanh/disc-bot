const { ApplicationCommandOptionType } = require("discord.js");
const User = require("../../models/User");

module.exports = {
  name: "give",
  description: "Give some of your coins to someone else.",
  options: [
    {
      name: "user",
      description: "The user you want to give coins to.",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "amount",
      description: "How many coins to give.",
      type: ApplicationCommandOptionType.Integer,
      minValue: 1,
      required: true,
    },
  ],

  callback: async (client, interaction) => {
    const targetUserId = interaction.options.get("user").value;
    const amount = interaction.options.get("amount").value;
    const guildId = interaction.guild.id;
    const senderId = interaction.member.id;

    await interaction.deferReply();

    if (targetUserId === senderId) {
      await interaction.editReply("You can't give coins to yourself.");
      return;
    }

    const target = await interaction.guild.members
      .fetch(targetUserId)
      .catch(() => null);

    if (!target) {
      await interaction.editReply("That user doesn't exist in this server.");
      return;
    }

    if (target.user.bot) {
      await interaction.editReply("You can't give coins to a bot.");
      return;
    }

    /*
      Kiểm tra số dư và trừ tiền trong CÙNG một thao tác (atomic).
      Nếu tách thành findOne() rồi save(), người dùng gọi lệnh 2 lần thật nhanh có thể tiêu quá số tiền đang có.
      Trả về null nếu không đủ tiền.
    */
    const sender = await User.findOneAndUpdate(
      { userId: senderId, guildId, balance: { $gte: amount } },
      { $inc: { balance: -amount } },
      { new: true }
    );

    if (!sender) {
      await interaction.editReply("You don't have enough coins.");
      return;
    }

    try {
      // upsert: tạo tài khoản nếu chưa có. lastDaily = 1970 để người nhận vẫn dùng được /daily ngay.
      await User.updateOne(
        { userId: targetUserId, guildId },
        { $inc: { balance: amount }, $setOnInsert: { lastDaily: new Date(0) } },
        { upsert: true }
      );
    } catch (error) {
      // Cộng tiền cho người nhận thất bại thì hoàn lại cho người gửi
      await User.updateOne(
        { userId: senderId, guildId },
        { $inc: { balance: amount } }
      );
      throw error;
    }

    await interaction.editReply(
      `You gave **${amount}** coins to <@${targetUserId}>. Your new balance is **${sender.balance}**.`
    );
  },
};
