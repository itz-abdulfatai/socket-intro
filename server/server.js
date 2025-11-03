const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const http = require("http");

const app = express();
app.use(cors({ origin: "*" }));

const server = http.createServer(app);
const rooms = [];

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["*"],
  },
});

io.on("connection", (socket) => {
  // console.log("user connected " + socket.id);

  socket.on("send_message", (data) => {
    if (!data.room) return;
    if (!rooms.includes(data.room)) return;
    socket.to(data.room).emit("recieve_message", data);
    console.log("message sent:", data.message);

    //socket.broadcast.emit("recieve_message", data);
  });

  socket.on("join_room", (data) => {
    if (!rooms.includes(data.room)) rooms.push(data.room);
    socket.join(data.room);
  });
});

const port = 3001;
server.listen(port, () => {
  console.log("server running at port " + port);
});
