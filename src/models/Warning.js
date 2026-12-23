const { Schema, model } = require("mongoose");

const warningSchema = new Schema(
  {
    guildId: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    moderatorId: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // Tự động thêm createdAt và updatedAt
);

warningSchema.index({ guildId: 1, userId: 1 });

module.exports = model("Warning", warningSchema);
