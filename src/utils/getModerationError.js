/*
  Kiểm tra xem người gọi lệnh (và bot) có được phép ban/kick/timeout thành viên này không.
  Dùng chung cho các lệnh trong thư mục moderation.
  checkBotRole: false → bỏ qua việc so sánh với role của bot (VD: /warn không cần bot tác động lên thành viên).
  Trả về: chuỗi thông báo lỗi nếu KHÔNG được phép, hoặc null nếu hợp lệ.
*/
module.exports = (
  interaction,
  targetMember,
  action,
  { checkBotRole = true } = {}
) => {
  const { guild, member } = interaction;

  // targetMember là null khi người dùng không có trong server.
  if (!targetMember) {
    return "That user doesn't exist in this server.";
  }

  if (targetMember.id === guild.ownerId) {
    return `You can't ${action} that user because they're the server owner.`;
  }

  const targetPosition = targetMember.roles.highest.position; // Role cao nhất của người bị xử lý
  const requesterPosition = member.roles.highest.position; // Role cao nhất của người gọi lệnh
  const botPosition = guild.members.me.roles.highest.position; // Role cao nhất của bot

  // Chủ server luôn có toàn quyền, kể cả khi không giữ role nào.
  if (member.id !== guild.ownerId && targetPosition >= requesterPosition) {
    return `You can't ${action} that user because they have the same/higher role than you.`;
  }

  if (checkBotRole && targetPosition >= botPosition) {
    return `I can't ${action} that user because they have the same/higher role than me.`;
  }

  return null;
};
