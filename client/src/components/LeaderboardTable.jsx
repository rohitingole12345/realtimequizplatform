function LeaderboardTable({ items, compact = false }) {
  if (!items?.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-400">
        No leaderboard data yet. Finish a game to create rankings.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
      <div className="grid grid-cols-[0.6fr_2fr_1fr_1fr] gap-3 border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
        <span>Rank</span>
        <span>Player</span>
        <span>{compact ? "Score" : "Points"}</span>
        <span>{compact ? "Live" : "Wins"}</span>
      </div>
      {items.map((item) => (
        <div
          key={item.userId || item.id || item.rank}
          className="grid grid-cols-[0.6fr_2fr_1fr_1fr] gap-3 px-4 py-3 text-sm text-slate-200 odd:bg-white/0 even:bg-white/[0.03]"
        >
          <span className="font-bold text-amber-300">#{item.rank}</span>
          <span>{item.name}</span>
          <span>{item.score ?? item.totalPoints}</span>
          <span>{compact ? (item.connected ? "On" : "Off") : item.wins}</span>
        </div>
      ))}
    </div>
  );
}

export default LeaderboardTable;
