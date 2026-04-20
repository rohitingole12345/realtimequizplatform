import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { CLIENT_URL, PORT } from "./config.js";
import { createQuizServer } from "./socket/quizServer.js";
import { createStore } from "./store.js";

const store = createStore();
let quizServer = null;
const app = createApp({
  store,
  getRooms: () => quizServer?.getRooms() || []
});
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL
  }
});

quizServer = createQuizServer({
  io,
  store
});

server.listen(PORT, () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
