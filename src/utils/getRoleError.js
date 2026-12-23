/*
  Kiểm tra xem bot có thể gán role này cho thành viên không.
  Dùng chung cho autorole-configure.js và role-panel.js.
  Trả về: chuỗi thông báo lỗi, hoặc null nếu hợp lệ.
*/
module.exports = (interaction, role) => {
  const { guild, member } = interaction;

  // @everyone và role do bot/tích hợp quản lý không thể gán thủ công.
  if (role.id === guild.id || role.managed) {
    return "That role can't be assigned to members.";
  }

  // Bot chỉ gán được những role thấp hơn role cao nhất của nó.
  if (role.position >= guild.members.me.roles.highest.position) {
    return "I can't assign that role because it's the same/higher than my highest role.";
  }

  // Không cho phép dùng bot để phát role cao hơn role của chính người gọi lệnh.
  if (
    member.id !== guild.ownerId &&
    role.position >= member.roles.highest.position
  ) {
    return "You can't use that role because it's the same/higher than your highest role.";
  }

  return null;
};
