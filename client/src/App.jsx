import { useEffect, useMemo, useState } from "react";
import AuthPage from "./pages/AuthPage";
import LobbyPage from "./pages/LobbyPage";
import QuizPage from "./pages/QuizPage";
import ResultsPage from "./pages/ResultsPage";
import RoomPage from "./pages/RoomPage";
import { fetchCurrentUser, fetchLeaderboard, fetchRooms, loginUser, registerUser } from "./services/api";
import { createSocket, emitWithAck } from "./services/socket";

const TOKEN_KEY = "quiz-platform-token";

function App() {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionEndsAt, setQuestionEndsAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [summary, setSummary] = useState(null);
  const [finalResults, setFinalResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const socket = useMemo(() => {
    if (!token) {
      return null;
    }

    return createSocket(token);
  }, [token]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!token) {
        setUser(null);
        setStats(null);
        setLeaderboard([]);
        setRooms([]);
        return;
      }

      try {
        const [meResponse, leaderboardResponse, roomsResponse] = await Promise.all([
          fetchCurrentUser(token),
          fetchLeaderboard(),
          fetchRooms()
        ]);

        setUser(meResponse.user);
        setStats(meResponse.stats);
        setLeaderboard(leaderboardResponse.items);
        setRooms(roomsResponse.items);
      } catch (error) {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setMessage(error.message);
      }
    }

    loadDashboardData();
  }, [token]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleConnect = () => {
      setMessage("Connected to the live quiz server.");
    };

    const handleRoomState = (nextRoom) => {
      setRoom(nextRoom);
    };

    const handleRoomsList = (items) => {
      setRooms(items);
    };

    const handleQuestion = (payload) => {
      setRoom(payload.room);
      setQuestion(payload.question);
      setQuestionIndex(payload.questionIndex);
      setQuestionEndsAt(payload.endsAt);
      setSelectedAnswer(null);
      setSummary(null);
      setFinalResults(null);
    };

    const handleQuestionSummary = (payload) => {
      setSummary(payload);
    };

    const handleQuizFinished = async (payload) => {
      setRoom(payload.room);
      setQuestion(null);
      setQuestionEndsAt(null);
      setSummary(null);
      setSelectedAnswer(null);
      setFinalResults({
        leaderboard: payload.leaderboard,
        questionHistory: payload.questionHistory
      });

      const leaderboardResponse = await fetchLeaderboard();
      setLeaderboard(leaderboardResponse.items);

      const meResponse = await fetchCurrentUser(token);
      setStats(meResponse.stats);
    };

    socket.on("connect", handleConnect);
    socket.on("room:state", handleRoomState);
    socket.on("rooms:list", handleRoomsList);
    socket.on("quiz:question", handleQuestion);
    socket.on("quiz:questionSummary", handleQuestionSummary);
    socket.on("quiz:finished", handleQuizFinished);

    socket.on("connect_error", (error) => {
      setMessage(error.message || "Unable to connect to live server.");
    });

    return () => {
      socket.off("connect", handleConnect);
      socket.off("room:state", handleRoomState);
      socket.off("rooms:list", handleRoomsList);
      socket.off("quiz:question", handleQuestion);
      socket.off("quiz:questionSummary", handleQuestionSummary);
      socket.off("quiz:finished", handleQuizFinished);
      socket.disconnect();
    };
  }, [socket, token]);

  useEffect(() => {
    if (!questionEndsAt) {
      setTimeLeft(20);
      return undefined;
    }

    const interval = window.setInterval(() => {
      const nextTimeLeft = Math.max(Math.ceil((questionEndsAt - Date.now()) / 1000), 0);
      setTimeLeft(nextTimeLeft);
    }, 250);

    return () => window.clearInterval(interval);
  }, [questionEndsAt]);

  const persistSession = (payload) => {
    window.localStorage.setItem(TOKEN_KEY, payload.token);
    setToken(payload.token);
    setUser(payload.user);
    setMessage("");
  };

  const handleAuthAction = async (action, formData) => {
    setLoading(true);
    setMessage("");

    try {
      const payload = await action(formData);
      persistSession(payload);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (name) => {
    if (!socket) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await emitWithAck(socket, "room:create", { name });
      setRoom(response.room);
      setFinalResults(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (code) => {
    if (!socket) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await emitWithAck(socket, "room:join", { code });
      setRoom(response.room);
      setFinalResults(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartRoom = async () => {
    if (!socket) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await emitWithAck(socket, "room:start");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (answerId) => {
    if (!socket || !question || selectedAnswer) {
      return;
    }

    setSelectedAnswer(answerId);

    try {
      await emitWithAck(socket, "answer:submit", { answerId });
    } catch (error) {
      setMessage(error.message);
      setSelectedAnswer(null);
    }
  };

  const handleLeaveRoom = async () => {
    if (!socket) {
      return;
    }

    setLoading(true);

    try {
      await emitWithAck(socket, "room:leave");
      setRoom(null);
      setQuestion(null);
      setQuestionEndsAt(null);
      setSummary(null);
      setSelectedAnswer(null);
      setFinalResults(null);

      const roomsResponse = await fetchRooms();
      setRooms(roomsResponse.items);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLobby = async () => {
    await handleLeaveRoom();
    const leaderboardResponse = await fetchLeaderboard();
    setLeaderboard(leaderboardResponse.items);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setStats(null);
    setRoom(null);
    setQuestion(null);
    setSummary(null);
    setFinalResults(null);
    setMessage("");
  };

  return (
    <div className="min-h-screen">
      {message ? (
        <div className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 px-4 py-3 text-center text-sm text-slate-200 backdrop-blur">
          {message}
        </div>
      ) : null}

      {!token || !user ? (
        <AuthPage
          loading={loading}
          onLogin={(formData) => handleAuthAction(loginUser, formData)}
          onRegister={(formData) => handleAuthAction(registerUser, formData)}
        />
      ) : finalResults && room ? (
        <ResultsPage
          room={room}
          leaderboard={finalResults.leaderboard}
          questionHistory={finalResults.questionHistory}
          onBackToLobby={handleBackToLobby}
        />
      ) : room && room.status === "waiting" ? (
        <RoomPage room={room} user={user} onStart={handleStartRoom} onLeave={handleLeaveRoom} loading={loading} />
      ) : room && room.status === "live" ? (
        <QuizPage
          room={room}
          question={question}
          questionIndex={questionIndex}
          totalQuestions={room.totalQuestions}
          timeLeft={timeLeft}
          selectedAnswer={selectedAnswer}
          summary={summary}
          onAnswer={handleSubmitAnswer}
        />
      ) : (
        <LobbyPage
          user={user}
          stats={stats}
          rooms={rooms}
          leaderboard={leaderboard}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onLogout={handleLogout}
          loading={loading}
        />
      )}
    </div>
  );
}

export default App;
