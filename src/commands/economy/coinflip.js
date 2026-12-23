const { ApplicationCommandOptionType } = require("discord.js");
const { randomInt } = require("crypto");
const User = require("../../models/User");

module.exports = {
  name: "coinflip",
  description: "Bet your coins on a coin flip.",
  options: [
    {
      name: "side",
      description: "The side you want to bet on.",
      type: ApplicationCommandOptionType.String,
      required: true,
      choices: [
        { name: "heads", value: "heads" },
        { name: "tails", value: "tails" },
      ],
    },
    {
      name: "amount",
      description: "How many coins to bet.",
      type: ApplicationCommandOptionType.Integer,
      minValue: 1,
      required: true,
    },
  ],

  callback: async (client, interaction) => {
    const side = interaction.options.get("side").value;
    const amount = interaction.options.get("amount").value;

    await interaction.deferReply();

    const result = randomInt(2) === 0 ? "heads" : "tails";
    const won = result === side;

    // Chỉ cập nhật nếu còn đủ tiền cược (kiểm tra và cập nhật trong cùng một thao tác, xem give.js).
    const user = await User.findOneAndUpdate(
      {
        userId: interaction.member.id,
        guildId: interaction.guild.id,
        balance: { $gte: amount },
      },
      { $inc: { balance: won ? amount : -amount } },
      { new: true }
    );

    if (!user) {
      await interaction.editReply("You don't have enough coins.");
      return;
    }

    await interaction.editReply(
      `The coin landed on **${result}**. You ${
        won ? "won" : "lost"
      } **${amount}** coins! Your new balance is **${user.balance}**.`
    );
  },
};
