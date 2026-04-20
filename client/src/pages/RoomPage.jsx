import LeaderboardTable from "../components/LeaderboardTable";

function RoomPage({ room, user, onStart, onLeave, loading }) {
  const isHost = room.hostUserId === user.id;

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur md:p-8">
          <p className="text-sm uppercase tracking-[0.25em] text-brand">Waiting Room</p>
          <h1 className="mt-3 text-4xl font-black text-white">{room.name}</h1>
          <p className="mt-3 text-slate-300">
            Share this room code with other players so they can join before the quiz starts.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Room Code</p>
              <p className="mt-3 text-3xl font-black tracking-[0.3em] text-brand">
                {room.code}
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Host</p>
              <p className="mt-3 text-3xl font-black text-white">
                {room.players.find((player) => player.userId === room.hostUserId)?.name}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Players</h2>
              <span className="text-sm text-slate-400">{room.players.length} joined</span>
            </div>
            <div className="space-y-3">
              {room.players.map((player) => (
                <div
                  key={player.userId}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {player.name}
                      {player.userId === user.id ? " (You)" : ""}
                    </p>
                    <p className="text-sm text-slate-400">
                      {player.userId === room.hostUserId ? "Host" : "Player"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${
                      player.connected
                        ? "bg-emerald-400/15 text-emerald-200"
                        : "bg-rose-400/15 text-rose-200"
                    }`}
                  >
                    {player.connected ? "Online" : "Offline"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {isHost ? (
              <button
                type="button"
                onClick={onStart}
                disabled={loading}
                className="flex-1 rounded-2xl bg-brand px-4 py-3 font-bold text-slate-950 transition hover:bg-teal-300 disabled:opacity-70"
              >
                {loading ? "Starting..." : "Start Live Quiz"}
              </button>
            ) : (
              <div className="flex-1 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300">
                Waiting for the host to start the live quiz session.
              </div>
            )}
            <button
              type="button"
              onClick={onLeave}
              className="rounded-2xl border border-white/10 px-4 py-3 font-bold text-white transition hover:border-brand hover:bg-slate-950"
            >
              Leave Room
            </button>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur">
          <h2 className="text-2xl font-bold text-white">Live Room Leaderboard</h2>
          <p className="mt-2 text-sm text-slate-400">
            Scores reset when the host starts the quiz, but this panel gives players a clear room snapshot.
          </p>
          <div className="mt-6">
            <LeaderboardTable items={room.leaderboard} compact />
          </div>
        </section>
      </div>
    </main>
  );
}

export default RoomPage;
