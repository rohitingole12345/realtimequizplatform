import { useState } from "react";
import LeaderboardTable from "../components/LeaderboardTable";

function LobbyPage({
  user,
  stats,
  rooms,
  leaderboard,
  onCreateRoom,
  onJoinRoom,
  onLogout,
  loading
}) {
  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const handleCreate = async (event) => {
    event.preventDefault();
    await onCreateRoom(roomName);
    setRoomName("");
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    await onJoinRoom(roomCode);
    setRoomCode("");
  };

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-brand">Dashboard</p>
              <h1 className="mt-2 text-3xl font-black text-white md:text-5xl">
                Welcome back, {user.name}
              </h1>
              <p className="mt-3 max-w-2xl text-slate-300">
                Create a live quiz room, join with a room code, or review the
                global leaderboard before your next game.
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-2xl border border-white/10 px-5 py-3 font-semibold text-slate-200 transition hover:border-brand hover:text-white"
            >
              Logout
            </button>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/70 p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Global Rank</p>
                <p className="mt-3 text-3xl font-black text-amber-300">
                  {stats?.rank ? `#${stats.rank}` : "--"}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/70 p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Total Points</p>
                <p className="mt-3 text-3xl font-black text-white">
                  {stats?.totalPoints ?? 0}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/70 p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Wins</p>
                <p className="mt-3 text-3xl font-black text-emerald-300">
                  {stats?.wins ?? 0}
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <form
                onSubmit={handleCreate}
                className="rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-6"
              >
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Create Room</h2>
                    <p className="mt-2 text-sm text-slate-400">
                      Start a private room and share the code with your classmates.
                    </p>
                  </div>
                  <input
                    value={roomName}
                    onChange={(event) => setRoomName(event.target.value)}
                    placeholder="e.g. Networking Quiz Battle"
                    className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-brand"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-2xl bg-brand px-4 py-3 font-bold text-slate-950 transition hover:bg-teal-300 disabled:opacity-70"
                  >
                    {loading ? "Please wait..." : "Create New Room"}
                  </button>
                </div>
              </form>

              <form
                onSubmit={handleJoin}
                className="rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-6"
              >
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Join Room</h2>
                    <p className="mt-2 text-sm text-slate-400">
                      Enter a room code to join another player&apos;s live session.
                    </p>
                  </div>
                  <input
                    value={roomCode}
                    onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
                    placeholder="Enter 6-character room code"
                    className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 uppercase tracking-[0.3em] text-white outline-none transition focus:border-brand"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-2xl border border-white/10 px-4 py-3 font-bold text-white transition hover:border-brand hover:bg-slate-950 disabled:opacity-70"
                  >
                    Join Existing Room
                  </button>
                </div>
              </form>
            </div>

            <div className="rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Active Rooms</h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Rooms update in real time when players create or leave them.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {rooms.length ? (
                  rooms.map((room) => (
                    <div
                      key={room.code}
                      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-white">{room.name}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          Code: <span className="font-bold text-brand">{room.code}</span> | Host: {room.hostName} | Players: {room.playerCount}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJoinRoom(room.code)}
                        className="rounded-2xl bg-white px-4 py-2 font-bold text-slate-950 transition hover:bg-slate-200"
                      >
                        Join
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 p-4 text-sm text-slate-400">
                    No active rooms yet. Create the first room and invite a player.
                  </div>
                )}
              </div>
            </div>
          </div>

          <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-6">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-white">Global Leaderboard</h2>
              <p className="mt-2 text-sm text-slate-400">
                Finished quiz sessions update these rankings automatically.
              </p>
            </div>
            <LeaderboardTable items={leaderboard} />
          </section>
        </section>
      </div>
    </main>
  );
}

export default LobbyPage;
