const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const { PORT, CLIENT_URL } = require("./config/env");
const registerChatSocket = require("./sockets/chat.socket");

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CLIENT_URL, credentials: true },
});

registerChatSocket(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});