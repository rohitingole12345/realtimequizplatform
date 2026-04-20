function QuizTimer({ timeLeft, totalTime = 15 }) {
  const percentage = Math.max((timeLeft / totalTime) * 100, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-slate-300">
        <span>Question Timer</span>
        <span>{timeLeft}s</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-800/70">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 transition-all duration-1000"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default QuizTimer;
