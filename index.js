import express from "express";
import dotenv from "dotenv";
import http from "http";

import { Server } from "socket.io";

dotenv.config();

function serve() {
  const app = express();
  app.use(express.json());
  const server = http.createServer(app);
  const players = new Map();

  app.get("/", (req, res) => {
    res.send("SERVER");
  });

  const ws = new Server(server, {
    cors: {
      origin: "http://localhost:8080", // allow this origin
      methods: ["GET", "POST"], // allow these HTTP methods
      credentials: true, // optional: allow cookies
    },
  });
  const PORT = process.env.PORT;

  ws.on("connection", (socket) => {
    console.log("CONNECTED NEW PLAYER");

    const newPlayer = {
      id: socket.id,
      x: Math.random() * 800,
      y: Math.random() * 1000,
      opts: { isLocal: false },
    };

    players.set(socket.id, newPlayer);
    console.log(players);

    socket.emit("currentPlayers", Object.fromEntries(players));

    socket.broadcast.emit("newPlayer", newPlayer);

    socket.on("playerMovement", (data) => {
      //handle movement or something
      const player = players.get(socket.id);
      if (player) {
        player.x = data.x;
        player.y = data.y;
        player.vx = data.vx;
        player.vy = data.vy;
      }

      socket.broadcast.emit("playerMoved", player);
    });

    socket.on("disconnect", () => {
      console.log(`A player disconnected, ${socket.id}`);
      players.delete(socket.id);

      socket.broadcast.emit("deletePlayer", { id: socket.id });
    });
  });

  server.listen(PORT, () => {
    console.log(`Server is running on port: http://localhost:${PORT}/`);
  });
}

serve();
