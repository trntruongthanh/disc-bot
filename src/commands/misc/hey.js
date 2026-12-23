module.exports = {
  name: "hey",
  description: "Replies with hey!",

  callback: async (client, interaction) => {
    await interaction.reply("hey!");
  },
};
