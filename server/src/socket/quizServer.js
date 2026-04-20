import jwt from "jsonwebtoken";
import { JWT_SECRET, QUESTION_DURATION_MS, SUMMARY_DURATION_MS } from "../config.js";
import { quizQuestions } from "../data/questions.js";

function generateRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let value = "";

  for (let index = 0; index < 6; index += 1) {
    value += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  return value;
}

function getPublicQuestion(question) {
  const { correctAnswer, ...publicQuestion } = question;
  return publicQuestion;
}

function buildLeaderboard(room) {
  return Array.from(room.players.values())
    .map((player) => ({
      userId: player.userId,
      name: player.name,
      score: player.score,
      connected: player.connected
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.name.localeCompare(right.name);
    })
    .map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));
}

function serializeRoom(room) {
  return {
    code: room.code,
    name: room.name,
    hostUserId: room.hostUserId,
    status: room.status,
    totalQuestions: room.questions.length,
    currentQuestionIndex: room.currentQuestionIndex,
    players: Array.from(room.players.values()).map((player) => ({
      userId: player.userId,
      name: player.name,
      score: player.score,
      connected: player.connected
    })),
    leaderboard: buildLeaderboard(room)
  };
}

function serializeRoomList(rooms) {
  return Array.from(rooms.values())
    .map((room) => ({
      code: room.code,
      name: room.name,
      hostName: room.players.get(room.hostUserId)?.name || "Host",
      status: room.status,
      playerCount: room.players.size
    }))
    .sort((left, right) => left.code.localeCompare(right.code));
}

export function createQuizServer({ io, store }) {
  const rooms = new Map();
  const socketToUser = new Map();
  const userToSockets = new Map();

  function getSocketsForUser(userId) {
    if (!userToSockets.has(userId)) {
      userToSockets.set(userId, new Set());
    }

    return userToSockets.get(userId);
  }

  function broadcastRoomList() {
    io.emit("rooms:list", serializeRoomList(rooms));
  }

  function emitRoomState(room) {
    io.to(room.code).emit("room:state", serializeRoom(room));
    broadcastRoomList();
  }

  function clearRoomTimers(room) {
    if (room.questionTimer) {
      clearTimeout(room.questionTimer);
      room.questionTimer = null;
    }

    if (room.summaryTimer) {
      clearTimeout(room.summaryTimer);
      room.summaryTimer = null;
    }
  }

  async function finishQuiz(room) {
    clearRoomTimers(room);
    room.status = "finished";
    room.currentQuestion = null;
    room.currentQuestionEndsAt = null;
    room.currentAnswers.clear();

    const leaderboard = buildLeaderboard(room);
    const persistedLeaderboard = leaderboard.map((entry) => ({
      userId: entry.userId,
      name: entry.name,
      score: entry.score,
      rank: entry.rank
    }));

    await store.recordCompletedGame({
      roomCode: room.code,
      roomName: room.name,
      leaderboard: persistedLeaderboard,
      questionHistory: room.questionHistory
    });

    io.to(room.code).emit("quiz:finished", {
      room: serializeRoom(room),
      leaderboard,
      questionHistory: room.questionHistory
    });

    emitRoomState(room);
  }

  function concludeQuestion(room) {
    if (room.status !== "live" || !room.currentQuestion) {
      return;
    }

    clearTimeout(room.questionTimer);
    room.questionTimer = null;

    const summary = {
      questionId: room.currentQuestion.id,
      prompt: room.currentQuestion.prompt,
      correctAnswer: room.currentQuestion.correctAnswer,
      correctAnswerLabel:
        room.currentQuestion.options.find((option) => option.id === room.currentQuestion.correctAnswer)?.label ||
        "",
      answers: Array.from(room.currentAnswers.values()),
      leaderboard: buildLeaderboard(room)
    };

    room.questionHistory.push(summary);

    io.to(room.code).emit("quiz:questionSummary", summary);
    emitRoomState(room);

    const isLastQuestion = room.currentQuestionIndex >= room.questions.length - 1;

    room.summaryTimer = setTimeout(async () => {
      room.summaryTimer = null;

      if (isLastQuestion) {
        await finishQuiz(room);
        return;
      }

      room.currentQuestionIndex += 1;
      launchQuestion(room);
    }, SUMMARY_DURATION_MS);
  }

  function launchQuestion(room) {
    clearRoomTimers(room);
    room.status = "live";
    room.currentQuestion = room.questions[room.currentQuestionIndex];
    room.currentQuestionEndsAt = Date.now() + QUESTION_DURATION_MS;
    room.currentAnswers = new Map();

    io.to(room.code).emit("quiz:question", {
      room: serializeRoom(room),
      questionIndex: room.currentQuestionIndex,
      question: getPublicQuestion(room.currentQuestion),
      endsAt: room.currentQuestionEndsAt
    });

    emitRoomState(room);

    room.questionTimer = setTimeout(() => {
      concludeQuestion(room);
    }, QUESTION_DURATION_MS);
  }

  function startQuiz(room) {
    room.status = "live";
    room.currentQuestionIndex = 0;
    room.questionHistory = [];

    for (const player of room.players.values()) {
      player.score = 0;
    }

    launchQuestion(room);
  }

  function findRoomByUserId(userId) {
    for (const room of rooms.values()) {
      if (room.players.has(userId)) {
        return room;
      }
    }

    return null;
  }

  function handlePlayerDisconnect(userId) {
    const room = findRoomByUserId(userId);

    if (!room) {
      return;
    }

    const player = room.players.get(userId);

    if (!player) {
      return;
    }

    player.connected = false;

    if (room.status === "waiting" && userId === room.hostUserId) {
      const nextHost = Array.from(room.players.values()).find((entry) => entry.userId !== userId);
      room.hostUserId = nextHost?.userId || room.hostUserId;
    }

    emitRoomState(room);
  }

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      next(new Error("Authentication required."));
      return;
    }

    try {
      const payload = jwt.verify(token, JWT_SECRET);
      socket.user = {
        id: payload.sub,
        name: payload.name,
        email: payload.email
      };
      next();
    } catch {
      next(new Error("Invalid token."));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.user;

    socketToUser.set(socket.id, user.id);
    getSocketsForUser(user.id).add(socket.id);
    socket.emit("rooms:list", serializeRoomList(rooms));

    socket.on("room:create", ({ name }, callback) => {
      const existingRoom = findRoomByUserId(user.id);

      if (existingRoom && existingRoom.status !== "finished") {
        callback?.({
          ok: false,
          message: `You are already in room ${existingRoom.code}.`
        });
        return;
      }

      let roomCode = generateRoomCode();

      while (rooms.has(roomCode)) {
        roomCode = generateRoomCode();
      }

      const room = {
        code: roomCode,
        name: name?.trim() || `${user.name}'s Room`,
        hostUserId: user.id,
        status: "waiting",
        players: new Map([
          [
            user.id,
            {
              userId: user.id,
              name: user.name,
              connected: true,
              score: 0
            }
          ]
        ]),
        questions: [...quizQuestions],
        currentQuestionIndex: -1,
        currentQuestion: null,
        currentQuestionEndsAt: null,
        currentAnswers: new Map(),
        questionHistory: [],
        questionTimer: null,
        summaryTimer: null
      };

      rooms.set(roomCode, room);
      socket.join(room.code);
      emitRoomState(room);

      callback?.({
        ok: true,
        room: serializeRoom(room)
      });
    });

    socket.on("room:join", ({ code }, callback) => {
      const roomCode = String(code || "").trim().toUpperCase();
      const room = rooms.get(roomCode);

      if (!room) {
        callback?.({ ok: false, message: "Room code was not found." });
        return;
      }

      const existingRoom = findRoomByUserId(user.id);

      if (existingRoom && existingRoom.code !== roomCode && existingRoom.status !== "finished") {
        callback?.({
          ok: false,
          message: `Leave your current room ${existingRoom.code} before joining another one.`
        });
        return;
      }

      room.players.set(user.id, {
        userId: user.id,
        name: user.name,
        connected: true,
        score: room.players.get(user.id)?.score || 0
      });

      socket.join(room.code);
      emitRoomState(room);

      callback?.({
        ok: true,
        room: serializeRoom(room)
      });
    });

    socket.on("room:leave", (_payload, callback) => {
      const room = findRoomByUserId(user.id);

      if (!room) {
        callback?.({ ok: true });
        return;
      }

      room.players.delete(user.id);
      socket.leave(room.code);

      if (room.players.size === 0) {
        clearRoomTimers(room);
        rooms.delete(room.code);
      } else {
        if (room.hostUserId === user.id) {
          room.hostUserId = Array.from(room.players.values())[0].userId;
        }

        emitRoomState(room);
      }

      broadcastRoomList();
      callback?.({ ok: true });
    });

    socket.on("room:start", (_payload, callback) => {
      const room = findRoomByUserId(user.id);

      if (!room) {
        callback?.({ ok: false, message: "Join a room first." });
        return;
      }

      if (room.hostUserId !== user.id) {
        callback?.({ ok: false, message: "Only the host can start the quiz." });
        return;
      }

      if (room.players.size < 1) {
        callback?.({ ok: false, message: "At least one player is required." });
        return;
      }

      startQuiz(room);
      callback?.({ ok: true });
    });

    socket.on("answer:submit", ({ answerId }, callback) => {
      const room = findRoomByUserId(user.id);

      if (!room || room.status !== "live" || !room.currentQuestion) {
        callback?.({ ok: false, message: "There is no active question right now." });
        return;
      }

      if (room.currentAnswers.has(user.id)) {
        callback?.({ ok: false, message: "You already answered this question." });
        return;
      }

      const now = Date.now();
      const isCorrect = answerId === room.currentQuestion.correctAnswer;
      const remainingSeconds = Math.max(Math.ceil((room.currentQuestionEndsAt - now) / 1000), 0);
      const pointsEarned = isCorrect ? 100 + remainingSeconds * 5 : 0;
      const player = room.players.get(user.id);

      player.score += pointsEarned;

      room.currentAnswers.set(user.id, {
        userId: user.id,
        name: user.name,
        answerId,
        isCorrect,
        pointsEarned
      });

      emitRoomState(room);
      callback?.({ ok: true, pointsEarned, isCorrect });

      if (room.currentAnswers.size >= room.players.size) {
        concludeQuestion(room);
      }
    });

    socket.on("disconnect", () => {
      const userId = socketToUser.get(socket.id);

      socketToUser.delete(socket.id);

      if (!userId) {
        return;
      }

      const sockets = getSocketsForUser(userId);
      sockets.delete(socket.id);

      if (sockets.size === 0) {
        userToSockets.delete(userId);
        handlePlayerDisconnect(userId);
      }
    });
  });

  return {
    getRooms() {
      return serializeRoomList(rooms);
    }
  };
}
