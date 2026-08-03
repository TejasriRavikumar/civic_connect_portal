const { verifyToken } = require("../utils/jwt");
const chatService = require("../modules/chat/chat.service");
const prisma = require("../config/db");

function registerChatSocket(io) {
  // Auth middleware for socket connections — runs before "connection" fires
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token provided"));
    try {
      const decoded = verifyToken(token);
      socket.user = decoded; // { id, role, departmentId }
      next();
    } catch (err) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join_complaint", async (complaintId) => {
      // Verify this user actually has a legitimate reason to be in this room:
      // either they filed the complaint, or they're the authority for its department.
      const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
      if (!complaint) return;

      const isOwner = complaint.citizenId === socket.user.id;
      const isAssignedAuthority =
        socket.user.role === "AUTHORITY" && socket.user.departmentId === complaint.departmentId;

      if (!isOwner && !isAssignedAuthority) {
        socket.emit("error_message", "Not authorized to join this conversation.");
        return;
      }

      socket.join(complaintId);
    });

    socket.on("send_message", async ({ complaintId, message }) => {
      // senderId now comes from the verified token, not from client input
      const saved = await chatService.saveMessage(complaintId, socket.user.id, message);
      io.to(complaintId).emit("receive_message", saved);
    });

    socket.on("disconnect", () => {
      // cleanup if needed
    });
  });
}

module.exports = registerChatSocket;