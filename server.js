const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

app.get("/chat/:roomId", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "chat.html"));
});

const rooms = {}; // roomId → Set(socketId)

io.on("connection", socket => {

  socket.on("join-room", roomId => {
    if (!rooms[roomId]) rooms[roomId] = new Set();

    if (rooms[roomId].size >= 2) {
      socket.emit("room-full");
      return;
    }

    rooms[roomId].add(socket.id);
    socket.join(roomId);
    socket.roomId = roomId;

    socket.to(roomId).emit("peer-joined");
  });

  socket.on("signal", data => {
    socket.to(socket.roomId).emit("signal", data);
  });

  socket.on("encrypted-message", data => {
    socket.to(socket.roomId).emit("encrypted-message", data);
  });

  socket.on("disconnect", () => {
    const r = socket.roomId;
    if (!r || !rooms[r]) return;

    rooms[r].delete(socket.id);
    socket.to(r).emit("peer-left");

    if (rooms[r].size === 0) delete rooms[r];
  });
});

server.listen(3000, () =>
  console.log("Running on http://localhost:3000")
);
