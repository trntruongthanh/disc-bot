const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "embed",
  description: "Sends an embed!",

  callback: async (client, interaction) => {
    const embed = new EmbedBuilder()
      .setTitle("Embed title")
      .setDescription("This is an embed description")
      .setColor("Random")
      .addFields(
        { name: "Regular field title", value: "Some value here" },
        { name: "\u200B", value: "\u200B" },
        { name: "Inline field title", value: "Some value here", inline: true },
        { name: "Inline field title", value: "Some value here", inline: true }
      )
      .addFields({
        name: "Inline field title",
        value: "Some value here",
        inline: true,
      })
      .setTimestamp()
      .setFooter({ text: "This is an embed footer" });

    await interaction.reply({ embeds: [embed] });
  },
};
