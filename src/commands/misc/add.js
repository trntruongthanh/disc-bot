const { ApplicationCommandOptionType } = require("discord.js");

module.exports = {
  name: "add",
  description: "Adds two numbers",
  options: [
    {
      name: "first-number",
      description: "The first number",
      type: ApplicationCommandOptionType.Number,
      required: true,
    },
    {
      name: "second-number",
      description: "The second number",
      type: ApplicationCommandOptionType.Number,
      required: true,
    },
  ],

  callback: async (client, interaction) => {
    const num1 = interaction.options.getNumber("first-number");
    const num2 = interaction.options.getNumber("second-number");

    await interaction.reply(`The sum is ${num1 + num2}`);
  },
};
