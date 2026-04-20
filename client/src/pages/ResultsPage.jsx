import LeaderboardTable from "../components/LeaderboardTable";

function ResultsPage({ room, leaderboard, questionHistory, onBackToLobby }) {
  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur md:p-8">
          <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.3em] text-amber-200">
            Session Complete
          </span>
          <h1 className="mt-5 text-4xl font-black text-white">{room.name}</h1>
          <p className="mt-3 text-slate-300">
            The quiz is finished. Final room rankings are shown below and the
            global leaderboard has been updated on the dashboard.
          </p>

          <div className="mt-6">
            <LeaderboardTable items={leaderboard} compact />
          </div>

          <button
            type="button"
            onClick={onBackToLobby}
            className="mt-6 w-full rounded-2xl bg-brand px-4 py-3 font-bold text-slate-950 transition hover:bg-teal-300"
          >
            Back To Lobby
          </button>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur">
          <h2 className="text-2xl font-bold text-white">Question Review</h2>
          <p className="mt-2 text-sm text-slate-400">
            Use this section during your demo to explain scoring, correctness, and round-by-round updates.
          </p>

          <div className="mt-6 space-y-3">
            {questionHistory.map((entry, index) => (
              <div
                key={entry.questionId}
                className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  Question {index + 1}
                </p>
                <p className="mt-2 font-semibold text-white">{entry.prompt}</p>
                <p className="mt-3 text-sm text-emerald-300">
                  Correct answer: {entry.correctAnswerLabel}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default ResultsPage;
